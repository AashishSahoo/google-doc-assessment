import { Router } from 'express';
import multer from 'multer';
import { importFile } from './import.controller.js';

const upload = multer({ limits: { fileSize: 2 * 1024 * 1024, files: 1 }, defParamCharset: 'utf8' });

export const importRoutes = ({ storage }) => Router().post('/', upload.single('file'), importFile(storage));
