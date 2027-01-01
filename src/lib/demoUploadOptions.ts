/**
 * Server settings for the upload demo.
 *
 * The public demo server sits behind Cloudflare, which answers requests with too
 * large a body with `413 Payload Too Large` (above 100 MB on the smaller plans).
 * By default tus-js-client sends the whole rest of the file in one request, so
 * large files failed. See https://github.com/tus/tus.io/issues/610.
 */
export const demoUploadOptions = {
  endpoint: 'https://tusd.tusdemo.net/files/',
  chunkSize: 50 * 1000 * 1000,
}
