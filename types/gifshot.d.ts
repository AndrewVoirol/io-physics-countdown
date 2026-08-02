declare module 'gifshot' {
  interface GifShotOptions {
    images?: string[];
    gifWidth?: number;
    gifHeight?: number;
    interval?: number;
    numFrames?: number;
    frameDuration?: number;
    sampleInterval?: number;
    numWorkers?: number;
  }

  interface GifShotResult {
    error: boolean;
    errorCode?: string;
    errorMsg?: string;
    image: string;
  }

  function createGIF(
    options: GifShotOptions,
    callback: (result: GifShotResult) => void,
  ): void;

  export default { createGIF };
}
