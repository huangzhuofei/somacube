const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { addSolution, checkSolutionExists, getAllSolutions, deleteSolution, getSolutionById, updateSolution } = require('../db/db');

// 确保数据库已经初始化
require('../db/init');

const app = express();
const port = process.env.PORT || 5000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 创建上传文件夹
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 配置文件存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  },
});

const upload = multer({ storage });

// 提供静态文件访问
app.use('/uploads', express.static(uploadsDir));

// 根路径处理
app.get('/', (req, res) => {
  res.json({ message: '索马立方体解法记录系统API服务器正在运行' });
});

// API 路由
app.get('/api/solutions', async (req, res) => {
  try {
    const solutions = await getAllSolutions();
    res.json(solutions);
  } catch (error) {
    console.error('获取解法失败:', error);
    res.status(500).json({ message: '获取解法失败', error: error.message });
  }
});

// 上传解法和图片
app.post('/api/solutions', upload.fields([
  { name: 'frontImage', maxCount: 1 },
  { name: 'backImage', maxCount: 1 }
]), async (req, res) => {
  try {
    const { lPosition, tPosition, t_protrusion_position, threeClawPosition, threeBlockPosition, note, dColor } = req.body;

    // 验证必填字段
    if (!lPosition || !tPosition || !threeClawPosition || !threeBlockPosition) {
      return res.status(400).json({ message: '所有坐标字段都是必填的' });
    }

    // 验证L型组件坐标为000时必须包含方向
    if (lPosition.startsWith('000') && (lPosition.length !== 4 || (lPosition[3] !== 'X' && lPosition[3] !== 'Y'))) {
      return res.status(400).json({ message: 'L型组件坐标为000时必须指定X或Y方向' });
    }

    // 验证坐标格式
    const validateCoordinate = (coord) => {
      // 对于L型组件坐标为000的特殊情况
      if (coord === lPosition && lPosition.startsWith('000') && lPosition.length === 4) {
        return true;
      }
      // 标准坐标格式验证
      return /^[0-2][0-2][0-2]$/.test(coord);
    };

    if (!validateCoordinate(lPosition) || !validateCoordinate(tPosition) || 
        !validateCoordinate(threeClawPosition) || !validateCoordinate(threeBlockPosition)) {
      return res.status(400).json({ message: '坐标格式不正确，应为3位数字（每位0-2）' });
    }

    // 如果提供了T型突起点坐标，验证其格式
    if (t_protrusion_position && !validateCoordinate(t_protrusion_position)) {
      return res.status(400).json({ message: 'T型突起点坐标格式不正确，应为3位数字（每位0-2）' });
    }

    const solution = {
      lPosition,
      tPosition,
      t_protrusion_position,
      threeClawPosition,
      threeBlockPosition,
      note: note || '',
      dColor: dColor || null,
      frontImage: req.files && req.files.frontImage ? `/uploads/${req.files.frontImage[0].filename}` : null,
      backImage: req.files && req.files.backImage ? `/uploads/${req.files.backImage[0].filename}` : null
    };

    // 检查是否已存在
    const existingSolution = await checkSolutionExists(solution);
    if (existingSolution) {
      // 如果上传了图片但解法已存在，删除上传的图片
      if (solution.frontImage) {
        fs.unlinkSync(path.join(__dirname, '..', solution.frontImage));
      }
      if (solution.backImage) {
        fs.unlinkSync(path.join(__dirname, '..', solution.backImage));
      }

      // 获取所有解法以计算重复解法的编号
      const allSolutions = await getAllSolutions();
      const duplicateIndex = allSolutions.findIndex(s => s.id === existingSolution.id);
      const solutionNumber = allSolutions.length - duplicateIndex;

      return res.status(409).json({ 
        message: '该解法已存在', 
        duplicateSolutionNumber: solutionNumber,
        duplicateSolution: existingSolution 
      });
    }

    // 添加解法
    const result = await addSolution(solution);
    res.status(201).json(result);
  } catch (error) {
    console.error('添加解法失败:', error);
    res.status(500).json({ message: '添加解法失败', error: error.message });
  }
});

// 更新解法
app.put('/api/solutions/:id', upload.fields([
  { name: 'frontImage', maxCount: 1 },
  { name: 'backImage', maxCount: 1 }
]), async (req, res) => {
  try {
    const solutionId = req.params.id;
    const { lPosition, tPosition, t_protrusion_position, threeClawPosition, threeBlockPosition, note, dColor } = req.body;

    // 验证必填字段
    if (!lPosition || !tPosition || !threeClawPosition || !threeBlockPosition) {
      return res.status(400).json({ message: '所有坐标字段都是必填的' });
    }

    // 验证L型组件坐标为000时必须包含方向
    if (lPosition.startsWith('000') && (lPosition.length !== 4 || (lPosition[3] !== 'X' && lPosition[3] !== 'Y'))) {
      return res.status(400).json({ message: 'L型组件坐标为000时必须指定X或Y方向' });
    }

    // 验证坐标格式
    const validateCoordinate = (coord) => {
      // 对于L型组件坐标为000的特殊情况
      if (coord === lPosition && lPosition.startsWith('000') && lPosition.length === 4) {
        return true;
      }
      // 标准坐标格式验证
      return /^[0-2][0-2][0-2]$/.test(coord);
    };

    if (!validateCoordinate(lPosition) || !validateCoordinate(tPosition) || 
        !validateCoordinate(threeClawPosition) || !validateCoordinate(threeBlockPosition)) {
      return res.status(400).json({ message: '坐标格式不正确，应为3位数字（每位0-2）' });
    }

    // 获取当前解法信息
    const existingSolution = await getSolutionById(solutionId);
    if (!existingSolution) {
      return res.status(404).json({ message: '未找到该解法' });
    }

    // 检查更新后的解法是否与其他解法重复
    const solution = {
      lPosition,
      tPosition,
      t_protrusion_position,
      threeClawPosition,
      threeBlockPosition,
      dColor: dColor || null
    };

    const duplicateSolution = await checkSolutionExists(solution);
    if (duplicateSolution && duplicateSolution.id !== parseInt(solutionId)) {
      // 获取所有解法以计算重复解法的编号
      const allSolutions = await getAllSolutions();
      const duplicateIndex = allSolutions.findIndex(s => s.id === duplicateSolution.id);
      const solutionNumber = allSolutions.length - duplicateIndex;

      // 如果上传了新图片，需要删除这些临时文件
      if (req.files && req.files.frontImage) {
        try {
          fs.unlinkSync(path.join(__dirname, '..', `/uploads/${req.files.frontImage[0].filename}`));
        } catch (err) {
          console.error('删除重复解法的前面图片失败:', err);
        }
      }
      if (req.files && req.files.backImage) {
        try {
          fs.unlinkSync(path.join(__dirname, '..', `/uploads/${req.files.backImage[0].filename}`));
        } catch (err) {
          console.error('删除重复解法的背面图片失败:', err);
        }
      }

      return res.status(409).json({ 
        message: '修改后的解法已存在', 
        duplicateSolutionNumber: solutionNumber,
        duplicateSolution: duplicateSolution 
      });
    }

    // 准备更新数据
    const updateData = {
      lPosition,
      tPosition,
      t_protrusion_position,
      threeClawPosition,
      threeBlockPosition,
      note: note || '',
      dColor: dColor || null,
      frontImage: req.files && req.files.frontImage ? `/uploads/${req.files.frontImage[0].filename}` : null,
      backImage: req.files && req.files.backImage ? `/uploads/${req.files.backImage[0].filename}` : null
    };

    // 如果上传了新图片，删除旧图片
    if (updateData.frontImage && existingSolution.front_image) {
      try {
        const oldFrontImagePath = path.join(__dirname, '..', existingSolution.front_image);
        if (fs.existsSync(oldFrontImagePath)) {
          fs.unlinkSync(oldFrontImagePath);
        }
      } catch (err) {
        console.error('删除旧的前面图片失败:', err);
      }
    }

    if (updateData.backImage && existingSolution.back_image) {
      try {
        const oldBackImagePath = path.join(__dirname, '..', existingSolution.back_image);
        if (fs.existsSync(oldBackImagePath)) {
          fs.unlinkSync(oldBackImagePath);
        }
      } catch (err) {
        console.error('删除旧的背面图片失败:', err);
      }
    }

    // 更新解法
    const result = await updateSolution(solutionId, updateData);
    res.json(result);
  } catch (error) {
    console.error('更新解法失败:', error);
    res.status(500).json({ message: '更新解法失败', error: error.message });
  }
});

// 删除解法
app.delete('/api/solutions/:id', async (req, res) => {
  try {
    const solutionId = req.params.id;
    
    // 获取解法信息以删除相关图片
    const solution = await getSolutionById(solutionId);
    if (solution) {
      // 删除图片文件
      if (solution.front_image) {
        const frontImagePath = path.join(__dirname, '..', solution.front_image);
        if (fs.existsSync(frontImagePath)) {
          fs.unlinkSync(frontImagePath);
        }
      }
      if (solution.back_image) {
        const backImagePath = path.join(__dirname, '..', solution.back_image);
        if (fs.existsSync(backImagePath)) {
          fs.unlinkSync(backImagePath);
        }
      }
      
      // 从数据库中删除
      await deleteSolution(solutionId);
      res.json({ message: '解法删除成功' });
    } else {
      res.status(404).json({ message: '未找到该解法' });
    }
  } catch (error) {
    console.error('删除解法失败:', error);
    res.status(500).json({ message: '删除解法失败', error: error.message });
  }
});

// 启动服务器
app.listen(port, '0.0.0.0', () => {
  console.log(`服务器运行在端口 ${port}`);
  console.log(`您可以通过以下地址访问：`);
  console.log(`- 本机访问：http://localhost:${port}`);
  console.log(`- 局域网访问：http://<本机IP地址>:${port}`);
}); 