export const VIDEO_EXTENSIONS = ['.mp4', '.webm'];

export const AUDIO_EXTENSIONS = [
  '.flac',
  '.alac',
  '.m4a',
  '.ape',
  '.mp3',
  '.aac',
  '.ogg',
  '.wma',
  '.opus',
  '.wav',
  '.aiff',
  '.aif',
  '.mid',
  '.midi',
];

export const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.heic', '.heif'];

export const FILE_EXTENSIONS = [
  '.glb',
  '.txt',
  '.md',
  '.json',
  '.csv',
  '.pdf',
  '.docx',
  '.zip',
  '.rar',
  '.7z',
];

export const isAudioFile = (ext: string = '') => AUDIO_EXTENSIONS.includes(ext.toLowerCase());
export const isVideoFile = (ext: string = '') => VIDEO_EXTENSIONS.includes(ext.toLowerCase());
export const isImageFile = (ext: string = '') => IMAGE_EXTENSIONS.includes(ext.toLowerCase());
export const isFileExt = (ext: string = '') => FILE_EXTENSIONS.includes(ext.toLowerCase());
