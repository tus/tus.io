import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { Upload } from 'tus-js-client'
import { demoUploadOptions } from '../src/lib/demoUploadOptions.ts'

const MAX_BODY_SIZE = 100 * 1000 * 1000

await test('the demo uploads files above the body limit of the proxy', async (t) => {
  let offset = 0
  const statuses: number[] = []

  // A minimal tus server behind a proxy that rejects large request bodies.
  const server = createServer((req, res) => {
    void (async () => {
      let received = 0
      for await (const part of req) received += (part as Buffer).length

      if (received > MAX_BODY_SIZE) {
        res.statusCode = 413
      } else if (req.method === 'POST') {
        res.statusCode = 201
        res.setHeader('Location', '/files/demo')
      } else {
        offset += received
        res.statusCode = 204
        res.setHeader('Upload-Offset', offset)
      }
      statuses.push(res.statusCode)
      res.end()
    })()
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())

  const file = Buffer.alloc(MAX_BODY_SIZE + 1)
  // In Node.js tus-js-client takes a Buffer, but its types only list browser inputs.
  const input = file as unknown as Blob
  const { port } = server.address() as AddressInfo
  await new Promise<void>((resolve, reject) => {
    new Upload(input, {
      ...demoUploadOptions,
      // Never contact the public server from a test.
      endpoint: `http://127.0.0.1:${port}/files/`,
      onSuccess: () => {
        resolve()
      },
      onError: reject,
    }).start()
  })

  assert.equal(offset, file.length)
  assert.deepEqual(statuses, [201, 204, 204, 204])
})
