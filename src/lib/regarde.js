/**
 * Regarde Engine - Pipeline vidéo/audio pour NEXUS INTELLIGENCE
 *
 * Pipeline :
 *   1. Téléchargement vidéo (TikWM API → fallback yt-dlp)
 *   2. Extraction audio (FFmpeg)
 *   3. Transcription (Whisper - Python)
 *   4. Extraction de frames (FFmpeg)
 *   5. Planche 5x4 (mosaïque de frames)
 *
 * Dégradation propre : si une dépendance système est absente
 * (ffmpeg, whisper, cookies), processVideo renvoie { success: false }
 * et l'analyseur continue sur la description seule.
 */

const path = require('path');
const fs = require('fs');
const os = require('os');
const { execSync } = require('child_process');

const WORKSPACE = process.env.REGARDE_WORKSPACE || path.join(os.homedir(), 'regarde');

class RegardeEngine {
  constructor() {
    // Chemins exportés (utilisés par les tests et l'analyzer)
    this.pythonCmd = process.env.REGARDE_PYTHON || 'python';
    this.ffmpegPath = process.env.REGARDE_FFMPEG || 'ffmpeg';
    this.chromeCookiesPath = process.env.REGARDE_CHROME_COOKIES ||
      (process.platform === 'win32'
        ? path.join(process.env.LOCALAPPDATA || 'C:\\', 'Google', 'Chrome', 'User Data', 'Default', 'Network', 'Cookies')
        : path.join(os.homedir(), '.config', 'google-chrome', 'Default', 'Cookies'));
  }

  /**
   * Traite une vidéo : téléchargement + transcription + frames
   * @param {string} url - URL TikTok
   * @param {string} videoId - ID de la vidéo
   * @returns {Promise<Object>} { success, transcript, tilePlanche, outputDir, framesDir }
   */
  async processVideo(url, videoId) {
    const outputDir = path.join(WORKSPACE, String(videoId));
    fs.mkdirSync(outputDir, { recursive: true });

    const result = {
      success: false,
      transcript: null,
      tilePlanche: null,
      outputDir,
      framesDir: path.join(outputDir, 'frames'),
      videoPath: null
    };

    // 1. Téléchargement de la vidéo
    try {
      const videoPath = await this.downloadVideo(url, outputDir);
      result.videoPath = videoPath;
      if (!videoPath) return result;
    } catch (e) {
      console.log('[REGARDE] Erreur téléchargement:', e.message);
      return result;
    }

    // 2. Extraction audio (FFmpeg)
    const audioPath = path.join(outputDir, 'audio.mp3');
    if (!this.hasFfmpeg()) {
      console.log('[REGARDE] FFmpeg absent - transcription non disponible');
      return result;
    }
    try {
      this.extractAudio(result.videoPath, audioPath);
    } catch (e) {
      console.log('[REGARDE] Erreur extraction audio:', e.message);
      return result;
    }

    // 3. Transcription (Whisper)
    if (this.hasWhisper()) {
      try {
        result.transcript = this.transcribe(audioPath, outputDir);
      } catch (e) {
        console.log('[REGARDE] Erreur transcription:', e.message);
      }
    } else {
      console.log('[REGARDE] Whisper absent - transcription non disponible');
    }

    // 4. Extraction de frames
    try {
      fs.mkdirSync(result.framesDir, { recursive: true });
      this.extractFrames(result.videoPath, result.framesDir);
    } catch (e) {
      console.log('[REGARDE] Erreur extraction frames:', e.message);
    }

    // 5. Planche 5x4
    try {
      result.tilePlanche = this.buildTilePlanche(result.framesDir, outputDir);
    } catch (e) {
      result.tilePlanche = null;
    }

    result.success = !!(result.transcript || result.tilePlanche);
    return result;
  }

  /**
   * Analyse les frames et la transcription pour produire des observations
   * @returns {Promise<Object>} observations
   */
  async analyzeFrames(transcriptPath, framesDir) {
    const observations = { frames: 0, transcriptChars: 0, highlights: [] };
    try {
      if (framesDir && fs.existsSync(framesDir)) {
        observations.frames = fs.readdirSync(framesDir).filter(f => /\.(jpe?g|png)$/i.test(f)).length;
      }
      if (transcriptPath && fs.existsSync(transcriptPath)) {
        observations.transcriptChars = fs.readFileSync(transcriptPath, 'utf8').length;
      }
    } catch (e) {
      // Best-effort
    }
    return observations;
  }

  // --- Dépendances système ---

  hasFfmpeg() {
    try {
      execSync(`${this.ffmpegPath} -version`, { stdio: 'ignore', shell: process.platform === 'win32' });
      return true;
    } catch {
      return false;
    }
  }

  hasWhisper() {
    try {
      execSync(`${this.pythonCmd} -c "import whisper"`, { stdio: 'ignore', shell: process.platform === 'win32' });
      return true;
    } catch {
      return false;
    }
  }

  extractAudio(videoPath, audioPath) {
    const cmd = `${this.ffmpegPath} -i "${videoPath}" -vn -acodec libmp3lame -y "${audioPath}"`;
    execSync(cmd, { stdio: 'ignore', shell: process.platform === 'win32' });
  }

  extractFrames(videoPath, framesDir) {
    const cmd = `${this.ffmpegPath} -i "${videoPath}" -vf "fps=0.5" "${path.join(framesDir, 'frame_%03d.jpg')}" -y`;
    execSync(cmd, { stdio: 'ignore', shell: process.platform === 'win32' });
  }

  transcribe(audioPath, outputDir) {
    const outBase = path.join(outputDir, 'transcription');
    const script = path.join(__dirname, '..', 'transcribe_whisper.py');
    execSync(`${this.pythonCmd} "${script}" "${audioPath}" "${outBase}"`,
      { stdio: 'pipe', shell: process.platform === 'win32' });
    const resultPath = outBase + '.txt';
    return fs.existsSync(resultPath) ? resultPath : null;
  }

  buildTilePlanche(framesDir, outputDir) {
    const frames = fs.readdirSync(framesDir).filter(f => /\.(jpe?g|png)$/i.test(f)).sort();
    if (frames.length < 4) return null;
    const tilePath = path.join(outputDir, 'planche_5x4.jpg');
    const step = Math.ceil(frames.length / 20);
    const selected = frames.filter((_, i) => i % step === 0).slice(0, 20);
    if (selected.length === 0) return null;
    const pattern = selected.map(f => path.join(framesDir, f)).join(',');
    const n = selected.length;
    const inputs = Array.from({ length: n }, (_, i) => `-i "${path.join(framesDir, selected[i])}"`).join(' ');
    const filter = `[0:v]scale=240:135[v0];${Array.from({ length: n }, (_, i) => `[v${i}][${i}+1:v]`).length}`;
    // Mosaïque simplifiée : concat horizontal par lignes de 5
    try {
      const filterComplex = Array.from({ length: n }, (_, i) => `[${i}:v]scale=240:135[v${i}]`).join(';') +
        Array.from({ length: Math.ceil(n / 5) }, (_, row) => {
          const cols = Array.from({ length: 5 }, (_, c) => `[v${row * 5 + c}]`).filter((_, c) => row * 5 + c < n).join('');
          return `${cols}hstack=inputs=${Math.min(5, n - row * 5)}[row${row}]`;
        }).join(';') +
        Array.from({ length: Math.ceil(n / 5) }, (_, row) => `[row${row}]`).join('') + `vstack=inputs=${Math.ceil(n / 5)}[v]`;
      execSync(`${this.ffmpegPath} ${inputs} -filter_complex "${filterComplex}" -map "[v]" "${tilePath}" -y`,
        { stdio: 'ignore', shell: process.platform === 'win32' });
      return fs.existsSync(tilePath) ? tilePath : null;
    } catch {
      return null;
    }
  }

  /**
   * Télécharge une vidéo via TikWM API (méthode préférée, sans cookies)
   * @returns {Promise<string|null>} chemin du fichier vidéo
   */
  async downloadVideo(url, outputDir) {
    const axios = require('axios');
    try {
      const response = await axios.get('https://www.tikwm.com/api/', {
        params: { url, hd: 1 },
        timeout: 15000,
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      const data = response.data?.data;
      if (!data?.play) throw new Error('TikWM: pas de URL de stream');

      const buffer = await axios.get(data.play, { responseType: 'arraybuffer', timeout: 30000 });
      const videoPath = path.join(outputDir, `${url.replace(/[^\w\d]/g, '')}.mp4`);
      fs.writeFileSync(videoPath, buffer.data);
      return videoPath;
    } catch (e) {
      console.log('[REGARDE] TikWM a echoue:', e.message, '- fallback yt-dlp');
      return this.downloadWithYtDlp(url, outputDir);
    }
  }

  /**
   * Fallback : téléchargement via yt-dlp (si installé)
   * @returns {string|null} chemin du fichier vidéo
   */
  downloadWithYtDlp(url, outputDir) {
    try {
      const videoPath = path.join(outputDir, `${url.replace(/[^\w\d]/g, '')}.mp4`);
      let cmd = `${this.pythonCmd} -m yt_dlp -o "${videoPath}" "${url}"`;
      if (fs.existsSync(this.chromeCookiesPath)) {
        const cookiesTxt = path.join(outputDir, 'cookies.txt');
        if (fs.existsSync(cookiesTxt)) {
          cmd += ` --cookies "${cookiesTxt}"`;
        }
      }
      execSync(cmd, { stdio: 'ignore', shell: process.platform === 'win32', timeout: 60000 });
      return fs.existsSync(videoPath) ? videoPath : null;
    } catch {
      return null;
    }
  }
}

module.exports = new RegardeEngine();
module.exports.RegardeEngine = RegardeEngine;
