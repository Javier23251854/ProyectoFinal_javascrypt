import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    estado: 'correcto',
    servicio: 'SpaceGo Backend Express',
    tecnologia: 'Express 5',
  });
});

export default router;
