export const LAYER_FILES = {
  mother_calm:     './assets/layers/mother_calm.png',
  mother_stressed: './assets/layers/mother_stressed.png',
  toddler_calm:    './assets/layers/toddler_calm.png',
  toddler_upset:   './assets/layers/toddler_upset.png',
  baby:            './assets/layers/baby.png',
  hand_comfort:    './assets/layers/hand_comfort.png',
  brain_child:     './assets/layers/brain_child.png',
  brain_adult:     './assets/layers/brain_adult.png',
  brain_sagittal:  './assets/layers/brain_sagittal.png',
  heart_anatomy:   './assets/layers/heart_anatomy.png',
  fg_blocks_table: './assets/layers/fg_blocks_table.png',
  bg_living_room:  './assets/layers/bg_living_room.jpg',
  bg_study_room:   './assets/layers/bg_study_room.jpg',
  bg_split_rooms:  './assets/layers/bg_split_rooms.jpg',
  bg_golden_park:  './assets/layers/bg_golden_park.jpg',
};

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function loadAllLayers() {
  const out = {};
  await Promise.all(
    Object.entries(LAYER_FILES).map(async ([k, url]) => {
      out[k] = await loadImg(url);
    })
  );
  return out;
}
