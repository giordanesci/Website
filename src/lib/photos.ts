import type { ImageMetadata } from 'astro';
import { getCollection, getEntry } from 'astro:content';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });

/** A photo's text and its web copy, which share the same file name. */
export async function getPhoto(id: string) {
  const entry = await getEntry('photos', id);
  if (!entry) throw new Error(`No text file for photo "${id}": expected src/content/photos/${id}.yaml`);
  const image = files[`../assets/photos/${id}.jpg`]?.default;
  if (!image) throw new Error(`No web copy for photo "${id}". Put the original in photos/ and run: npm run import`);
  return { id, image, ...entry.data };
}

export type Photo = Awaited<ReturnType<typeof getPhoto>>;

/** Every photo that has a text file, in file-name order. */
export async function getPhotos() {
  const entries = await getCollection('photos');
  return Promise.all(entries.map(({ id }) => id).sort().map(getPhoto));
}
