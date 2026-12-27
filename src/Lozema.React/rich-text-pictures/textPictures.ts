import type { TextPictureOptions, TextPictures } from '../rich-text/picture-types';
import { PicturePanel } from './PicturePanel';

/** For `pictures` of `RichTextEditor`: people choose, paste and drop pictures, describe them, and set their size and place. */
export const textPictures = (options: TextPictureOptions): TextPictures => ({ Panel: PicturePanel, options });
