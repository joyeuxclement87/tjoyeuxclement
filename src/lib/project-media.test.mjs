import test from "node:test";
import assert from "node:assert/strict";
import { resolveProjectCoverPath } from "./project-media.ts";

const image = {
  uid: "image-1",
  media_type: "image",
  media_path: "project/gallery.webp",
};
const video = {
  uid: "video-1",
  media_type: "video",
  media_path: "google-drive:drive-file-id",
  thumbnail_path: "project/video-thumbnail.webp",
};

test("keeps image-only project covers on the image path", () => {
  assert.equal(resolveProjectCoverPath([image], "", "project/cover.webp"), "project/cover.webp");
  assert.equal(resolveProjectCoverPath([image], "image-1", ""), "project/gallery.webp");
});

test("uses a video's saved thumbnail as its cover", () => {
  assert.equal(resolveProjectCoverPath([video], "video-1", ""), "project/video-thumbnail.webp");
});

test("mixed projects can select either image or video as the cover", () => {
  assert.equal(resolveProjectCoverPath([image, video], "image-1", ""), "project/gallery.webp");
  assert.equal(resolveProjectCoverPath([image, video], "video-1", ""), "project/video-thumbnail.webp");
});
