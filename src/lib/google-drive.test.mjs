import test from "node:test";
import assert from "node:assert/strict";
import { getGoogleDriveFileId, googleDrivePreviewUrl } from "./google-drive.ts";

const fileId = "1AbCDefGhIJklmn_0123456789-abcdefgh";

test("extracts a file ID from supported Drive links and plain IDs", () => {
  assert.equal(getGoogleDriveFileId(fileId), fileId);
  assert.equal(
    getGoogleDriveFileId(`https://drive.google.com/file/d/${fileId}/view?usp=sharing`),
    fileId,
  );
  assert.equal(getGoogleDriveFileId(`https://drive.google.com/open?id=${fileId}`), fileId);
  assert.equal(getGoogleDriveFileId(`https://drive.google.com/uc?id=${fileId}`), fileId);
  assert.equal(googleDrivePreviewUrl(fileId), `https://drive.google.com/file/d/${fileId}/preview`);
});

test("rejects unsupported, insecure, and malformed Drive links", () => {
  assert.equal(getGoogleDriveFileId(`https://example.com/file/d/${fileId}/view`), null);
  assert.equal(getGoogleDriveFileId(`http://drive.google.com/file/d/${fileId}/view`), null);
  assert.equal(getGoogleDriveFileId(`https://drive.google.com/drive/folders/${fileId}`), null);
  assert.equal(getGoogleDriveFileId(`https://drive.google.com/drive/folders/${fileId}?id=${fileId}`), null);
  assert.equal(getGoogleDriveFileId("https://drive.google.com/file/d/bad/view"), null);
  assert.equal(googleDrivePreviewUrl("bad"), null);
  assert.equal(googleDrivePreviewUrl(`${fileId}\n`), null);
});
