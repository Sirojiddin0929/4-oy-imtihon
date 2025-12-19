import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

export const posterUploadOptions = {
  storage: diskStorage({
    destination: './uploads/posters',
    filename: (req, file, cb) => {
      const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.originalname.match(/\.(jpg|jpeg|png|webp)$/i)) {
      return cb(new Error('Faqat rasm fayllari ruxsat etiladi!'), false);
    }
    cb(null, true);
  },
};

export const videoUploadOptions = {
  storage: diskStorage({
    destination: './uploads/videos',
    filename: (req, file, cb) => {
      const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.originalname.match(/\.(mp4|mkv|avi|mov)$/i)) {
      return cb(new Error('Faqat video fayllari!'), false);
    }
    cb(null, true);
  },
};