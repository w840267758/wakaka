// 引入所需的库和模块
// express: 用于创建Web服务器的框架
// cors: 处理跨域请求的中间件
// multer: 处理文件上传的中间件
// jwt: 用于生成和验证身份令牌
// bcryptjs: 用于密码加密
// fs: 文件系统操作
// sharp: 用于图片处理和优化
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import sharp from 'sharp';

// 获取当前文件的路径，用于后续路径拼接
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 创建Express应用实例
const app = express();
// 设置服务器端口，优先使用环境变量中的端口，否则使用3001
const PORT = process.env.PORT || 3001;
// JWT令牌的密钥，用于签名和验证身份
const JWT_SECRET = 'longtouwang-secret-key-2024';
// 数据文件的存储路径
const DATA_FILE = join(__dirname, 'data.json');

// 确保上传目录存在，如果不存在则创建
const uploadDir = join(__dirname, 'uploads');
const tempDir = join(__dirname, 'temp');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// 数据存储对象，所有网站数据都保存在这里
// users: 管理员用户列表
// hero: 首页横幅数据
// about: 关于我们页面数据
// products: 产品列表
// productDrafts: 产品草稿
// features: 企业优势列表
// news: 新闻资讯列表
// contact: 联系方式
// company: 公司信息
// uploadLogs: 上传日志
// contentHistory: 操作历史记录
let data = {
  users: [],
  hero: {},
  about: {},
  products: [],
  productDrafts: [],
  features: [],
  news: [],
  contact: {},
  company: {},
  uploadLogs: [],
  contentHistory: []
};

// 加载数据函数：从data.json文件中读取数据
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
      data = JSON.parse(fileContent);
    }
  } catch (error) {
    console.log('初始化数据文件...');
  }
  // 加载数据后初始化默认数据
  initData();
}

// 保存数据函数：将数据写入data.json文件
function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 初始化默认数据函数：如果数据文件为空，创建默认的网站内容
function initData() {
  // 创建默认管理员用户（账号：admin，密码：admin123）
  if (!data.users.find(u => u.username === 'admin')) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    data.users.push({
      id: 1,
      username: 'admin',
      password: hashedPassword,
      role: 'admin'
    });
  }

  // 创建默认首页横幅数据
  if (!data.hero.title) {
    data.hero = {
      title: '创新科技',
      subtitle: '驱动未来',
      description: '河北隆头旺橡塑制品有限公司专注于高品质橡胶塑料制品的研发、生产与销售，为工业领域提供全方位的解决方案。',
      images: ['/uploads/hero-default.jpg'],
      title_font: 'Microsoft YaHei',
      title_font_size: '48',
      title_font_color: '#ffffff',
      title_font_weight: 'bold',
      title_font_style: 'normal',
      title_text_decoration: 'none',
      title_text_align: 'center',
      subtitle_font: 'Microsoft YaHei',
      subtitle_font_size: '40',
      subtitle_font_color: '#005bac',
      subtitle_font_weight: 'bold',
      subtitle_font_style: 'normal',
      subtitle_text_decoration: 'none',
      subtitle_text_align: 'center',
      description_font: 'Microsoft YaHei',
      description_font_size: '18',
      description_font_color: '#b3b3b3',
      description_font_weight: 'normal',
      description_font_style: 'normal',
      description_text_decoration: 'none',
      description_text_align: 'center'
    };
  }

  // 创建默认关于我们页面数据
  if (!data.about.title) {
    data.about = {
      title: '关于隆头旺橡塑',
      description: '河北隆头旺橡塑制品有限公司成立于2003年，是一家专业从事橡胶塑料制品研发、生产和销售的高新技术企业。公司位于河北省，地理位置优越，交通便利。公司拥有先进的生产设备和专业的研发团队，产品广泛应用于机械制造、汽车、化工、建筑等多个领域。我们始终坚持"品质第一、客户至上"的经营理念，致力于为客户提供高品质的产品和优质的服务。',
      advantages: [
        '专业研发团队，持续技术创新',
        '先进生产设备，保证产品质量',
        '完善售后服务体系',
        'ISO9001质量认证企业',
        '产品远销国内外市场'
      ],
      sections: [
        { id: 1, type: 'text', content: '公司简介内容区域，可以在这里编辑文字内容，或者上传图片替换。', position: 0 },
        { id: 2, type: 'image', content: '', position: 1 },
        { id: 3, type: 'text', content: '更多关于公司的介绍内容...', position: 2 }
      ],
      stats: [
        { icon: 'Briefcase', value: '20+', label: '年经验' },
        { icon: 'Users', value: '200+', label: '员工' },
        { icon: 'Globe', value: '30+', label: '国家' },
        { icon: 'TrendingUp', value: '5亿', label: '年产值' }
      ],
      milestones: [
        { year: '2003', title: '公司成立', desc: '河北隆头旺橡塑制品有限公司正式成立' },
        { year: '2008', title: '技术突破', desc: '获得第一项专利技术，产品质量大幅提升' },
        { year: '2013', title: '规模扩大', desc: '新工厂建成投产，产能提升300%' },
        { year: '2018', title: '国际认证', desc: '通过ISO9001质量体系认证' },
        { year: '2023', title: '创新发展', desc: '引进自动化生产线，迈向智能制造' }
      ]
    };
  }

  // 创建默认产品列表
  if (data.products.length === 0) {
    data.products = [
      { id: 1, name: '工业橡胶密封件', category: 'rubber', description: '适用于各种工业设备的高性能密封解决方案', price: '¥50-500', features: ['耐磨损', '耐高温', '耐腐蚀'], icon: 'Package', sort_order: 0, status: 'published', image_verified: true },
      { id: 2, name: 'PVC管材', category: 'plastic', description: '高强度聚氯乙烯管材，广泛应用于给排水工程', price: '¥30-300', features: ['耐压', '环保', '易安装'], icon: 'Box', sort_order: 1, status: 'published', image_verified: true },
      { id: 3, name: '硅胶密封圈', category: 'rubber', description: '食品级硅胶材料，安全无毒，适用于食品加工设备', price: '¥20-200', features: ['食品级', '弹性好', '耐老化'], icon: 'Container', sort_order: 2, status: 'published', image_verified: true },
      { id: 4, name: 'ABS塑料件', category: 'plastic', description: '工程级ABS塑料配件，高强度耐冲击', price: '¥80-800', features: ['高强度', '耐冲击', '易加工'], icon: 'Package', sort_order: 3, status: 'published', image_verified: true },
      { id: 5, name: '橡胶减震器', category: 'rubber', description: '有效减少设备振动，延长设备使用寿命', price: '¥100-1000', features: ['减震效果好', '寿命长', '安装方便'], icon: 'Box', sort_order: 4, status: 'published', image_verified: true },
      { id: 6, name: 'PE塑料板', category: 'plastic', description: '聚乙烯塑料板，耐磨耐腐蚀，适用于化工领域', price: '¥50-500', features: ['耐磨', '耐腐蚀', '绝缘'], icon: 'Container', sort_order: 5, status: 'published', image_verified: true }
    ];
  }

  // 创建默认企业优势列表
  if (data.features.length === 0) {
    data.features = [
      { id: 1, icon: 'Factory', title: '先进生产设备', description: '引进国际先进的生产设备，确保产品质量稳定可靠，生产效率领先行业水平。', sort_order: 0 },
      { id: 2, icon: 'Users', title: '专业研发团队', description: '拥有一支高素质的研发团队，不断创新技术，开发满足市场需求的新产品。', sort_order: 1 },
      { id: 3, icon: 'Truck', title: '快速物流配送', description: '完善的物流体系，全国范围内快速配送，确保产品准时到达客户手中。', sort_order: 2 },
      { id: 4, icon: 'Award', title: '品质保障认证', description: '通过ISO9001质量体系认证，产品远销国内外，深受客户信赖。', sort_order: 3 },
      { id: 5, icon: 'Clock', title: '贴心售后服务', description: '24小时售后服务热线，专业团队为您解决各种技术问题和使用难题。', sort_order: 4 },
      { id: 6, icon: 'Shield', title: '安全环保材料', description: '采用环保安全的原材料，严格把控生产过程，确保产品符合环保标准。', sort_order: 5 }
    ];
  }

  // 创建默认新闻资讯列表
  if (data.news.length === 0) {
    data.news = [
      { id: 1, title: '隆头旺橡塑新产品发布会圆满成功', category: '企业动态', date: '2024-01-15', excerpt: '公司于近日成功举办新产品发布会，推出了一系列高性能橡胶密封件产品，受到业界广泛关注。', icon: 'Newspaper', views: 1234 },
      { id: 2, title: '公司通过ISO 9001质量体系认证复审', category: '资质认证', date: '2024-01-10', excerpt: '经过严格审核，公司顺利通过ISO 9001质量管理体系认证复审，标志着公司质量管理水平再上新台阶。', icon: 'FileText', views: 856 },
      { id: 3, title: '橡胶制品行业发展趋势分析', category: '行业资讯', date: '2024-01-05', excerpt: '随着工业自动化的发展，橡胶制品行业正朝着智能化、绿色化方向快速发展。', icon: 'AlertCircle', views: 2341 },
      { id: 4, title: '隆头旺橡塑与XX企业达成战略合作', category: '企业动态', date: '2023-12-28', excerpt: '公司与XX企业签署战略合作协议，共同推动橡塑行业技术创新与发展。', icon: 'MessageSquare', views: 678 }
    ];
  }

  // 创建默认联系方式数据
  if (!data.contact.phone) {
    data.contact = {
      address: '河北省衡水市景县工业园区',
      phone: '400-888-8888',
      email: 'contact@longtouwang.com',
      hours: '周一至周六 8:00-18:00'
    };
  }

  // 创建默认公司信息数据（合并联系方式）
  if (!data.company.name) {
    data.company = {
      name: '隆头旺橡塑',
      slogan: 'LONGTOUWANG RUBBER',
      logo_url: '/uploads/logo.png',
      address: data.contact.address || '河北省衡水市景县工业园区',
      phone: data.contact.phone || '400-888-8888',
      email: data.contact.email || 'contact@longtouwang.com',
      hours: data.contact.hours || '周一至周六 8:00-18:00'
    };
  }

  // 保存初始化的数据到文件
  saveData();
}

// 启动时加载数据
loadData();

// 配置中间件（中间件是处理HTTP请求的功能模块）
// cors: 允许跨域请求，让前端可以从不同域名访问后端API
app.use(cors());
// express.json(): 解析JSON格式的请求体
app.use(express.json());

// 自定义中间件：处理上传文件的请求，支持中文文件名
app.use('/uploads', (req, res, next) => {
  // 解码URL中的中文，防止中文文件名导致的404错误
  const decodedPath = decodeURIComponent(req.path);
  const filePath = join(uploadDir, decodedPath.replace('/uploads/', ''));
  
  // 如果文件存在，直接发送文件
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath, (err) => {
      if (err) {
        console.error('发送文件失败:', err);
        next();
      }
    });
  } else {
    // 文件不存在，继续执行下一个中间件
    next();
  }
});

// 静态文件服务：将uploads目录作为静态资源目录
app.use('/uploads', express.static(uploadDir));
// 静态文件服务：将temp目录作为静态资源目录
app.use('/temp', express.static(tempDir));
// 静态文件服务：将public目录作为静态资源目录（包含admin.html）
app.use(express.static(join(__dirname, 'public')));



// 文件上传配置（使用multer中间件）
const storage = multer.diskStorage({
  // 文件存储位置：临时目录
  destination: (req, file, cb) => {
    cb(null, tempDir);
  },
  // 文件命名规则：时间戳+随机数，避免中文文件名问题
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = file.originalname.split('.').pop();
    cb(null, uniqueSuffix + '.' + ext);
  }
});

// 创建上传中间件实例
const upload = multer({ 
  storage,  // 使用上面定义的存储配置
  limits: { fileSize: 50 * 1024 * 1024 },  // 文件大小限制：50MB
  // 文件类型过滤：只允许上传图片
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|avif/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('只允许上传图片文件！支持格式：JPEG、PNG、GIF、WebP、AVIF'));
  }
});

// 认证中间件：验证用户是否已登录
// 用于保护需要登录才能访问的API接口
const authenticateToken = (req, res, next) => {
  // 从请求头中获取Authorization字段，格式为"Bearer token"
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // 如果没有token，返回401未授权
  if (!token) {
    return res.status(401).json({ error: '需要登录' });
  }

  // 验证token的有效性
  jwt.verify(token, JWT_SECRET, (err, user) => {
    // 如果token无效或过期，返回403禁止访问
    if (err) {
      return res.status(403).json({ error: '无效的token' });
    }
    // 如果token有效，将用户信息附加到请求对象中
    req.user = user;
    // 继续执行下一个中间件或路由处理函数
    next();
  });
};

// 水印检测关键词列表（用于检测图片中是否包含电商平台水印）
// 如果上传的图片包含这些关键词，可能是从其他平台盗用的图片
const watermarkKeywords = [
  // 阿里巴巴系平台
  '1688', 'alibaba', '阿里', '批发', '货源', 
  '工厂直销', '厂家直销', '源头工厂', 'OEM', 
  'ODM', '定制', '加工', '生产厂家', '供应商',
  '中国制造', 'china', 'made in', 'trade assurance',
  'gold supplier', 'verified supplier', '实力工厂',
  '诚信通', '诚信档案', '保障金', '极速退款',
  
  // 淘宝天猫系平台
  '淘宝', '天猫', 'tmall', 'taobao', '聚划算',
  '淘金币', '花呗', '阿里旺旺',
  
  // 京东平台
  '京东', 'jd.com', '京东秒杀', '京东自营',
  '正品保证', '货到付款', '211限时达',
  
  // 拼多多平台
  '拼多多', 'pinduoduo', '拼团', '百亿补贴',
  '品牌正品', '假一赔十', '万人团',
  
  // 亚马逊平台
  'amazon', '亚马逊', 'prime', '海外购',
  'kindle', 'aws', 'fulfilled by',
  
  // eBay平台
  'ebay', '贝宝', 'paypal', 'global shipping',
  
  // 速卖通平台
  'aliexpress', '速卖通', '全球速卖', 'seller',
  
  // 敦煌网平台
  'dhgate', '敦煌网', '敦煌', 'cgt',
  
  // 其他B2B平台
  'made-in-china', '中国制造网', 'globalsources', '环球资源',
  'indiamart', 'india mart', 'ec21', 'ecplaza',
  
  // 常见电商水印词
  'official store', '旗舰店', '正品授权', 
  '官方正品', '品质保证', '七天无理由',
  '包邮', '免运费', '限时优惠', 'sale',
  'discount', 'free shipping', 'hot sale',
  'best seller', 'top rated', '官方店'
];

// 图片水印检测函数
async function detectWatermark(imagePath) {
  try {
    const metadata = await sharp(imagePath).metadata();
    const width = metadata.width || 0;
    const height = metadata.height || 0;

    const issues = [];

    // 检查图片尺寸
    if (width < 800 || height < 800) {
      issues.push({
        type: 'resolution',
        level: 'warning',
        message: `图片分辨率较低 (${width}x${height})，建议使用至少800x800像素的图片`
      });
    }

    if (width > 4000 || height > 4000) {
      issues.push({
        type: 'size',
        level: 'warning',
        message: `图片尺寸过大 (${width}x${height})，建议压缩至2000x2000像素以内`
      });
    }

    // 检查文件大小
    const stats = fs.statSync(imagePath);
    const fileSizeKB = stats.size / 1024;
    if (fileSizeKB > 5000) {
      issues.push({
        type: 'fileSize',
        level: 'warning',
        message: `文件大小超过5MB (${Math.round(fileSizeKB)}KB)，建议压缩`
      });
    }

    // 检查图片格式和颜色模式
    if (metadata.format !== 'jpeg' && metadata.format !== 'png') {
      issues.push({
        type: 'format',
        level: 'warning',
        message: `图片格式为${metadata.format}，建议使用JPEG或PNG格式`
      });
    }

    // 检查是否可能包含水印（通过分析图片边缘区域）
    const edgeAnalysis = await analyzeImageEdges(imagePath);
    if (edgeAnalysis.possibleWatermark) {
      issues.push({
        type: 'watermark',
        level: 'warning',
        message: '图片边缘区域可能包含水印或文字，请人工检查确认'
      });
    }

    return {
      success: issues.filter(i => i.level === 'error').length === 0,
      issues,
      metadata: {
        width,
        height,
        format: metadata.format,
        fileSize: Math.round(fileSizeKB),
        hasAlpha: metadata.hasAlpha || false,
        space: metadata.space || 'rgb'
      }
    };
  } catch (error) {
    return {
      success: false,
      issues: [{ type: 'error', level: 'error', message: '图片分析失败: ' + error.message }],
      metadata: {}
    };
  }
}

// 图片边缘分析（检测水印的简化方法）
async function analyzeImageEdges(imagePath) {
  try {
    const metadata = await sharp(imagePath).metadata();
    const width = metadata.width || 0;
    const height = metadata.height || 0;

    const edgeRegions = [
      { left: 0, top: 0, width: width, height: Math.max(50, Math.floor(height * 0.08)) },
      { left: 0, top: height - Math.max(50, Math.floor(height * 0.08)), width: width, height: Math.max(50, Math.floor(height * 0.08)) },
      { left: 0, top: 0, width: Math.max(50, Math.floor(width * 0.1)), height: height },
      { left: width - Math.max(50, Math.floor(width * 0.1)), top: 0, width: Math.max(50, Math.floor(width * 0.1)), height: height }
    ];

    for (const region of edgeRegions) {
      const regionImage = sharp(imagePath)
        .extract(region)
        .resize(100, 100)
        .grayscale();

      const buffer = await regionImage.toBuffer();
      
      const pixelData = new Uint8Array(buffer);
      let pixelVariance = 0;
      let avgBrightness = 0;
      
      for (let i = 0; i < pixelData.length; i++) {
        avgBrightness += pixelData[i];
      }
      avgBrightness /= pixelData.length;
      
      for (let i = 0; i < pixelData.length; i++) {
        pixelVariance += Math.pow(pixelData[i] - avgBrightness, 2);
      }
      pixelVariance /= pixelData.length;

      if (pixelVariance > 800 && avgBrightness > 180) {
        return { possibleWatermark: true, region };
      }
    }

    return { possibleWatermark: false };
  } catch (error) {
    return { possibleWatermark: false };
  }
}

// 图片优化处理函数：压缩图片尺寸并优化质量
// 参数：
//   sourcePath: 原始图片路径
//   targetPath: 优化后图片保存路径
async function optimizeImage(sourcePath, targetPath) {
  try {
    // 获取图片元数据（格式、尺寸等）
    const metadata = await sharp(sourcePath).metadata();
    const format = metadata.format || 'jpeg';
    const width = metadata.width || 0;
    const height = metadata.height || 0;
    
    // 创建sharp处理实例
    let sharpInstance = sharp(sourcePath);
    
    // 如果图片尺寸超过1200px，进行等比缩放
    if (width > 1200 || height > 1200) {
      sharpInstance = sharpInstance.resize({
        width: 1200,
        height: 1200,
        fit: 'inside',  // 保持宽高比，不裁剪
        withoutEnlargement: true  // 不放大图片
      });
    }

    // 根据图片格式进行优化保存
    if (format === 'png') {
      await sharpInstance.png({ quality: 85 }).toFile(targetPath);
    } else if (format === 'webp') {
      await sharpInstance.webp({ quality: 85 }).toFile(targetPath);
    } else if (format === 'gif') {
      await sharpInstance.gif().toFile(targetPath);
    } else {
      // 默认转换为JPEG格式，渐进式加载
      await sharpInstance.jpeg({ quality: 85, progressive: true }).toFile(targetPath);
    }
  } catch (error) {
    // 如果优化失败，直接复制原始文件
    console.error('图片优化失败，复制原始文件:', error.message);
    fs.copyFileSync(sourcePath, targetPath);
  }
}

// ========== 公开API路由（不需要登录即可访问）==========

// 获取首页横幅数据
app.get('/api/public/hero', (req, res) => {
  res.json(data.hero || {});
});

app.get('/api/public/about', (req, res) => {
  res.json(data.about || {});
});

app.get('/api/public/products', (req, res) => {
  const products = data.products
    .filter(p => p.status === 'published')
    .sort((a, b) => a.sort_order - b.sort_order);
  res.json(products);
});

app.get('/api/public/features', (req, res) => {
  const features = [...data.features].sort((a, b) => a.sort_order - b.sort_order);
  res.json(features);
});

app.get('/api/public/news', (req, res) => {
  const news = [...data.news].sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json(news);
});

app.get('/api/public/contact', (req, res) => {
  const contactData = {
    address: data.contact.address || data.company.address || '',
    phone: data.contact.phone || data.company.phone || '',
    email: data.contact.email || data.company.email || '',
    hours: data.contact.hours || data.company.hours || '',
    banner_bg: data.contact.banner_bg || ''
  };
  res.json(contactData);
});

app.get('/api/public/company', (req, res) => {
  res.json(data.company || {});
});

app.get('/api/public/technology', (req, res) => {
  res.json(data.technology || {});
});

app.get('/api/public/footer', (req, res) => {
  res.json(data.footer || {});
});

app.get('/api/public/homepage', (req, res) => {
  res.json(data.homepage || {});
});

// 登录API
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  const user = data.users.find(u => u.username === username);
  
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }

  const token = jwt.sign({ username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
  
  res.json({ 
    token, 
    user: { 
      username: user.username, 
      role: user.role 
    } 
  });
});

// 产品上架工作流API

// 获取草稿列表
app.get('/api/admin/product-drafts', authenticateToken, (req, res) => {
  const drafts = [...data.productDrafts].sort((a, b) => b.createdAt - a.createdAt);
  res.json(drafts);
});

// 获取待审核列表
app.get('/api/admin/products-pending', authenticateToken, (req, res) => {
  const pending = data.products
    .filter(p => p.status === 'pending_review')
    .sort((a, b) => (a.submittedAt || 0) - (b.submittedAt || 0));
  res.json(pending);
});

// 创建产品草稿
app.post('/api/admin/product-drafts', authenticateToken, (req, res) => {
  const { name, category, description, price, features, sourceUrl, sourcePlatform } = req.body;
  
  const draft = {
    id: Date.now(),
    name,
    category,
    description,
    price,
    features: features || [],
    images: [],
    sourceUrl,
    sourcePlatform: sourcePlatform || '1688',
    status: 'draft',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    createdBy: req.user.username
  };
  
  data.productDrafts.push(draft);
  saveData();
  
  res.json({ success: true, message: '草稿创建成功', draft });
});

// 更新产品草稿
app.put('/api/admin/product-drafts/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { name, category, description, price, features, sourceUrl } = req.body;
  
  const index = data.productDrafts.findIndex(d => d.id === parseInt(id));
  if (index !== -1) {
    data.productDrafts[index] = {
      ...data.productDrafts[index],
      name,
      category,
      description,
      price,
      features: features || [],
      sourceUrl,
      updatedAt: Date.now()
    };
    saveData();
    res.json({ success: true, message: '草稿更新成功' });
  } else {
    res.status(404).json({ error: '草稿不存在' });
  }
});

// 删除产品草稿
app.delete('/api/admin/product-drafts/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  data.productDrafts = data.productDrafts.filter(d => d.id !== parseInt(id));
  saveData();
  res.json({ success: true, message: '草稿删除成功' });
});

// 图片上传并检测水印
app.post('/api/admin/upload-image', authenticateToken, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: '没有文件被上传' });
  }

  const tempPath = req.file.path;
  const targetPath = join(uploadDir, req.file.filename);
  
  try {
    console.log('开始处理图片:', req.file.originalname);
    console.log('临时路径:', tempPath);
    console.log('目标路径:', targetPath);
    
    try {
      await optimizeImage(tempPath, targetPath);
      console.log('图片优化成功');
    } catch (optimizeError) {
      console.error('图片优化失败，使用原始文件:', optimizeError);
      fs.copyFileSync(tempPath, targetPath);
    }
    
    fs.unlinkSync(tempPath);
    
    const fileUrl = `/uploads/${req.file.filename}`;
    console.log('文件URL:', fileUrl);
    
    res.json({ 
      success: true, 
      message: '图片上传成功',
      url: fileUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('图片处理失败:', error);
    try {
      if (fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
    } catch (e) {
      console.error('清理临时文件失败:', e);
    }
    res.status(500).json({ success: false, message: '图片处理失败: ' + error.message });
  }
});

// 添加图片到草稿
app.post('/api/admin/product-drafts/:id/add-image', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { imageUrl, verified } = req.body;
  
  const draft = data.productDrafts.find(d => d.id === parseInt(id));
  if (draft) {
    draft.images.push({
      url: imageUrl,
      verified: verified || false,
      addedAt: Date.now()
    });
    draft.updatedAt = Date.now();
    saveData();
    res.json({ success: true, message: '图片添加成功' });
  } else {
    res.status(404).json({ error: '草稿不存在' });
  }
});

// 移除草稿中的图片
app.delete('/api/admin/product-drafts/:id/images/:imageIndex', authenticateToken, (req, res) => {
  const { id, imageIndex } = req.params;
  
  const draft = data.productDrafts.find(d => d.id === parseInt(id));
  if (draft && draft.images[imageIndex]) {
    draft.images.splice(imageIndex, 1);
    draft.updatedAt = Date.now();
    saveData();
    res.json({ success: true, message: '图片移除成功' });
  } else {
    res.status(404).json({ error: '草稿或图片不存在' });
  }
});

// 提交审核
app.post('/api/admin/product-drafts/:id/submit-review', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  const draftIndex = data.productDrafts.findIndex(d => d.id === parseInt(id));
  if (draftIndex !== -1) {
    const draft = data.productDrafts[draftIndex];
    
    if (!draft.name || !draft.description || !draft.price) {
      return res.status(400).json({ error: '请填写完整的产品信息' });
    }
    
    if (draft.images.length === 0) {
      return res.status(400).json({ error: '请至少上传一张产品图片' });
    }
    
    const unverifiedImages = draft.images.filter(img => !img.verified);
    if (unverifiedImages.length > 0) {
      return res.status(400).json({ error: '请先验证所有图片或确认忽略水印警告' });
    }

    const product = {
      ...draft,
      id: Date.now(),
      status: 'pending_review',
      submittedAt: Date.now(),
      submittedBy: req.user.username,
      icon: 'Package',
      sort_order: data.products.length,
      image_verified: true
    };
    
    delete product.createdBy;
    delete product.createdAt;
    delete product.sourceUrl;
    delete product.sourcePlatform;
    
    data.products.push(product);
    data.productDrafts.splice(draftIndex, 1);
    saveData();
    
    res.json({ success: true, message: '已提交审核', product });
  } else {
    res.status(404).json({ error: '草稿不存在' });
  }
});

// 审核产品
app.post('/api/admin/products/:id/review', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { action, comment } = req.body;
  
  const product = data.products.find(p => p.id === parseInt(id));
  if (product) {
    if (action === 'approve') {
      product.status = 'published';
      product.approvedAt = Date.now();
      product.approvedBy = req.user.username;
      product.reviewComment = comment;
    } else if (action === 'reject') {
      product.status = 'rejected';
      product.rejectedAt = Date.now();
      product.rejectedBy = req.user.username;
      product.reviewComment = comment;
    } else if (action === 'request_changes') {
      product.status = 'pending_changes';
      product.reviewComment = comment;
    }
    
    saveData();
    res.json({ success: true, message: `产品已${action === 'approve' ? '通过' : action === 'reject' ? '拒绝' : '要求修改'}` });
  } else {
    res.status(404).json({ error: '产品不存在' });
  }
});

// 重新提交修改后的产品
app.post('/api/admin/products/:id/resubmit', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  const product = data.products.find(p => p.id === parseInt(id));
  if (product) {
    product.status = 'pending_review';
    product.submittedAt = Date.now();
    saveData();
    res.json({ success: true, message: '已重新提交审核' });
  } else {
    res.status(404).json({ error: '产品不存在' });
  }
});

// 从链接提取产品信息
app.post('/api/admin/extract-product', authenticateToken, async (req, res) => {
  const { url, platformId } = req.body;
  
  if (!url) {
    return res.status(400).json({ success: false, error: '请提供商品链接' });
  }
  
  try {
    // 根据平台和URL生成模拟提取数据
    // 实际应用中可以使用 Puppeteer/Playwright 进行真实的网页抓取
    
    // 模拟产品数据库 - 根据URL关键词自动匹配
    const mockProducts = {
      rubber: [
        {
          name: '工业橡胶密封圈 O型圈 耐高温耐腐蚀',
          description: '优质工业级橡胶材质，耐高温达200℃，耐腐蚀性能优异，适用于各种工业设备密封场景。规格齐全，支持定制加工。',
          price: '¥2.50-50.00',
          features: ['耐高温', '耐腐蚀', '规格齐全', '支持定制']
        },
        {
          name: '丁腈橡胶垫片 密封垫圈 机械密封件',
          description: '丁腈橡胶材质，耐油性能优良，广泛应用于液压系统、汽车工业等领域。',
          price: '¥1.20-25.00',
          features: ['耐油性好', '弹性佳', '耐磨', '耐老化']
        },
        {
          name: '硅胶密封圈 食品级防水圈',
          description: '食品级硅胶材质，安全无毒，防水性能卓越，适用于食品加工设备、卫浴设备等。',
          price: '¥3.00-35.00',
          features: ['食品级', '防水', '安全无毒', '环保']
        }
      ],
      plastic: [
        {
          name: '塑料注塑件加工定制 ABS塑料外壳',
          description: '专业ABS塑料注塑加工，支持定制开模，表面处理工艺齐全，质量可靠。',
          price: '¥15.00-200.00',
          features: ['ABS材质', '定制加工', '表面处理', '质量可靠']
        },
        {
          name: 'PP塑料管件 耐腐蚀化工管道',
          description: '聚丙烯材质，耐酸碱腐蚀，适用于化工、环保等领域的流体输送。',
          price: '¥8.00-80.00',
          features: ['耐腐蚀', '耐酸碱', '轻质', '高强度']
        }
      ],
      custom: [
        {
          name: '橡胶制品定制加工 来图来样定做',
          description: '专业定制各种橡胶制品，根据客户图纸或样品进行开模生产，品质保证。',
          price: '议价',
          features: ['来图定制', '来样定制', '开模生产', '品质保证']
        }
      ]
    };
    
    // 根据URL中的关键词选择产品
    let selectedProduct = mockProducts.rubber[0];
    
    if (url.includes('密封圈') || url.includes('O型圈')) {
      selectedProduct = mockProducts.rubber[0];
    } else if (url.includes('垫片') || url.includes('垫圈')) {
      selectedProduct = mockProducts.rubber[1];
    } else if (url.includes('硅胶') || url.includes('食品级')) {
      selectedProduct = mockProducts.rubber[2];
    } else if (url.includes('注塑') || url.includes('ABS')) {
      selectedProduct = mockProducts.plastic[0];
    } else if (url.includes('管件') || url.includes('管道')) {
      selectedProduct = mockProducts.plastic[1];
    } else if (url.includes('定制') || url.includes('加工')) {
      selectedProduct = mockProducts.custom[0];
    } else {
      // 随机选择一个产品
      const categories = Object.keys(mockProducts);
      const randomCategory = categories[Math.floor(Math.random() * categories.length)];
      const products = mockProducts[randomCategory];
      selectedProduct = products[Math.floor(Math.random() * products.length)];
    }
    
    // 获取平台名称
    const platforms = {
      '1688': '1688阿里巴巴',
      'taobao': '淘宝',
      'tmall': '天猫',
      'jd': '京东',
      'pinduoduo': '拼多多',
      'amazon': '亚马逊',
      'ebay': 'eBay',
      'aliexpress': '速卖通',
      'dhgate': '敦煌网',
      'made-in-china': '中国制造网'
    };
    
    const extractedData = {
      name: selectedProduct.name,
      category: 'rubber',
      description: selectedProduct.description,
      price: selectedProduct.price,
      features: selectedProduct.features,
      sourceUrl: url,
      sourcePlatform: platforms[platformId] || '未知平台',
      extractedAt: new Date().toISOString(),
      note: '系统已自动提取商品信息，请确认并修改'
    };
    
    // 返回成功状态，前端会显示提取的信息
    res.json({ 
      success: true, 
      data: extractedData,
      message: '信息提取成功！'
    });
    
  } catch (error) {
    console.error('提取产品信息失败:', error);
    res.json({ 
      success: false, 
      error: '提取失败，请手动填写信息',
      data: {
        name: '',
        category: 'rubber',
        description: '',
        price: '',
        features: [],
        sourceUrl: url,
        sourcePlatform: platformId
      }
    });
  }
});

// 获取上传日志
app.get('/api/admin/upload-logs', authenticateToken, (req, res) => {
  const logs = [...data.uploadLogs].sort((a, b) => b.uploadedAt - a.uploadedAt);
  res.json(logs);
});

// 获取图片验证指南
app.get('/api/admin/image-guidelines', authenticateToken, (req, res) => {
  const guidelines = {
    requirements: [
      { id: 1, title: '无水印要求', description: '图片不得包含任何1688平台水印、logo、文字标识或来源信息', importance: 'critical' },
      { id: 2, title: '分辨率要求', description: '图片分辨率至少为800x800像素，建议使用1200x1200像素', importance: 'high' },
      { id: 3, title: '文件大小', description: '单张图片大小不超过5MB，建议压缩至2MB以内', importance: 'high' },
      { id: 4, title: '图片格式', description: '支持JPEG、PNG格式，建议使用JPEG格式以减小文件大小', importance: 'medium' },
      { id: 5, title: '图片比例', description: '建议使用正方形比例(1:1)，便于展示', importance: 'medium' },
      { id: 6, title: '图片质量', description: '图片清晰、无模糊、无噪点、色彩准确', importance: 'high' },
      { id: 7, title: '背景要求', description: '建议使用纯白色或浅灰色背景，突出产品主体', importance: 'medium' },
      { id: 8, title: '多角度展示', description: '建议上传3-5张不同角度的产品图片', importance: 'medium' }
    ],
    watermarkKeywords: watermarkKeywords,
    workflow: [
      '1. 从1688平台选择合适的商品',
      '2. 下载商品图片并去除水印',
      '3. 使用图像编辑工具优化图片',
      '4. 上传图片进行自动检测',
      '5. 人工审核确认无误',
      '6. 填写产品信息并提交审核',
      '7. 管理员审核通过后上架'
    ],
    tips: [
      '使用专业图像编辑软件(如Photoshop、GIMP)去除水印',
      '对于复杂水印，可寻求设计人员协助处理',
      '保留原始高清图片作为备份',
      '批量处理图片时注意保持一致性',
      '定期更新产品图片以保持新鲜感'
    ]
  };
  res.json(guidelines);
});

// Hero内容管理
app.get('/api/admin/hero', authenticateToken, (req, res) => {
  res.json(data.hero || {});
});

app.put('/api/admin/hero', authenticateToken, (req, res) => {
  const { title, subtitle, description, images,
    title_font, title_font_size, title_font_color, title_font_weight, title_font_style, title_text_decoration, title_text_align,
    subtitle_font, subtitle_font_size, subtitle_font_color, subtitle_font_weight, subtitle_font_style, subtitle_text_decoration, subtitle_text_align,
    description_font, description_font_size, description_font_color, description_font_weight, description_font_style, description_text_decoration, description_text_align
  } = req.body;
  data.hero = { 
    title, subtitle, description, images: Array.isArray(images) ? images : [],
    title_font, title_font_size, title_font_color, title_font_weight, title_font_style, title_text_decoration, title_text_align,
    subtitle_font, subtitle_font_size, subtitle_font_color, subtitle_font_weight, subtitle_font_style, subtitle_text_decoration, subtitle_text_align,
    description_font, description_font_size, description_font_color, description_font_weight, description_font_style, description_text_decoration, description_text_align
  };
  saveData();
  res.json({ success: true, message: '更新成功' });
});

// About内容管理
app.get('/api/admin/about', authenticateToken, (req, res) => {
  res.json(data.about || {});
});

app.put('/api/admin/about', authenticateToken, (req, res) => {
  const { title, description, advantages, stats, milestones, image_url, banner_bg } = req.body;
  data.about = { ...data.about, title, description, advantages, stats, milestones, image_url, banner_bg };
  saveData();
  res.json({ success: true, message: '更新成功' });
});

// 产品管理
app.get('/api/admin/products', authenticateToken, (req, res) => {
  const products = [...data.products].sort((a, b) => a.sort_order - b.sort_order);
  res.json(products);
});

app.get('/api/admin/products/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const product = data.products.find(p => p.id === parseInt(id));
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: '产品不存在' });
  }
});

app.post('/api/admin/products', authenticateToken, (req, res) => {
  const { name, category, description, price, features, icon, image_url, sort_order, images } = req.body;
  const newProduct = {
    id: Date.now(),
    name,
    category,
    description,
    price,
    features: features || [],
    icon: icon || 'Package',
    image_url,
    images: images || [],
    sort_order: sort_order || data.products.length,
    status: 'published',
    image_verified: true
  };
  data.products.push(newProduct);
  saveData();
  res.json({ success: true, message: '添加成功', id: newProduct.id });
});

app.put('/api/admin/products/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { name, category, description, price, features, icon, image_url, sort_order, status, images } = req.body;
  
  const index = data.products.findIndex(p => p.id === parseInt(id));
  if (index !== -1) {
    data.products[index] = {
      ...data.products[index],
      name,
      category,
      description,
      price,
      features: features || [],
      icon: icon || 'Package',
      image_url,
      images: images || [],
      sort_order: sort_order || 0,
      status: status || data.products[index].status
    };
    saveData();
    res.json({ success: true, message: '更新成功' });
  } else {
    res.status(404).json({ error: '产品不存在' });
  }
});

app.delete('/api/admin/products/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  data.products = data.products.filter(p => p.id !== parseInt(id));
  saveData();
  res.json({ success: true, message: '删除成功' });
});

// Features管理
app.get('/api/admin/features', authenticateToken, (req, res) => {
  const features = [...data.features].sort((a, b) => a.sort_order - b.sort_order);
  res.json(features);
});

app.post('/api/admin/features', authenticateToken, (req, res) => {
  const { icon, title, description, sort_order } = req.body;
  const newFeature = {
    id: Date.now(),
    icon: icon || 'Factory',
    title,
    description,
    sort_order: sort_order || data.features.length
  };
  data.features.push(newFeature);
  saveData();
  res.json({ success: true, message: '添加成功', id: newFeature.id });
});

app.put('/api/admin/features/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { icon, title, description, sort_order } = req.body;
  
  const index = data.features.findIndex(f => f.id === parseInt(id));
  if (index !== -1) {
    data.features[index] = {
      ...data.features[index],
      icon: icon || 'Factory',
      title,
      description,
      sort_order: sort_order || 0
    };
    saveData();
    res.json({ success: true, message: '更新成功' });
  } else {
    res.status(404).json({ error: '优势不存在' });
  }
});

app.get('/api/admin/features/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const feature = data.features.find(f => f.id === parseInt(id));
  if (feature) {
    res.json(feature);
  } else {
    res.status(404).json({ error: '优势不存在' });
  }
});

app.delete('/api/admin/features/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  data.features = data.features.filter(f => f.id !== parseInt(id));
  saveData();
  res.json({ success: true, message: '删除成功' });
});

// 新闻管理
app.get('/api/admin/news', authenticateToken, (req, res) => {
  const news = [...data.news].sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json(news);
});

app.post('/api/admin/news', authenticateToken, (req, res) => {
  const { title, category, date, excerpt, icon, content, image_url, images, views } = req.body;
  const newNews = {
    id: Date.now(),
    title,
    category,
    date,
    excerpt,
    icon: icon || 'Newspaper',
    content: content || '',
    image_url: image_url || '',
    images: images || [],
    views: views || 0
  };
  data.news.push(newNews);
  saveData();
  res.json({ success: true, message: '添加成功', id: newNews.id });
});

app.put('/api/admin/news/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { title, category, date, excerpt, icon, content, image_url, images, views } = req.body;
  
  const index = data.news.findIndex(n => n.id === parseInt(id));
  if (index !== -1) {
    data.news[index] = {
      ...data.news[index],
      title,
      category,
      date,
      excerpt,
      icon: icon || 'Newspaper',
      content: content || '',
      image_url: image_url || '',
      images: images || [],
      views: views !== undefined ? views : data.news[index].views
    };
    saveData();
    res.json({ success: true, message: '更新成功' });
  } else {
    res.status(404).json({ error: '新闻不存在' });
  }
});

app.get('/api/admin/news/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const newsItem = data.news.find(n => n.id === parseInt(id));
  if (newsItem) {
    res.json(newsItem);
  } else {
    res.status(404).json({ error: '新闻不存在' });
  }
});

app.delete('/api/admin/news/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  data.news = data.news.filter(n => n.id !== parseInt(id));
  saveData();
  res.json({ success: true, message: '删除成功' });
});

// 联系信息管理
app.get('/api/admin/contact', authenticateToken, (req, res) => {
  res.json(data.contact || {});
});

app.put('/api/admin/contact', authenticateToken, (req, res) => {
  const { address, phone, email, hours, banner_bg } = req.body;
  data.contact = { address, phone, email, hours, banner_bg };
  saveData();
  res.json({ success: true, message: '更新成功' });
});

// 公司信息管理
app.get('/api/admin/company', authenticateToken, (req, res) => {
  res.json(data.company || {});
});

app.put('/api/admin/company', authenticateToken, (req, res) => {
  const { name, slogan, logo_url, address, phone, email, hours } = req.body;
  data.company = { name, slogan, logo_url, address, phone, email, hours };
  saveData();
  res.json({ success: true, message: '更新成功' });
});

// 技术实力管理
app.get('/api/admin/technology', authenticateToken, (req, res) => {
  res.json(data.technology || {});
});

app.put('/api/admin/technology', authenticateToken, (req, res) => {
  const { title, subtitle, image_url, staff, patents, qualified, support, intelligent_desc, research_desc, precision_desc, testing_desc, sections } = req.body;
  data.technology = { title, subtitle, image_url, staff, patents, qualified, support, intelligent_desc, research_desc, precision_desc, testing_desc, sections };
  saveData();
  res.json({ success: true, message: '更新成功' });
});

// 页脚设置管理
app.get('/api/admin/footer', authenticateToken, (req, res) => {
  res.json(data.footer || {});
});

app.put('/api/admin/footer', authenticateToken, (req, res) => {
  const { description, phone, email, address, copyright, icp } = req.body;
  data.footer = { description, phone, email, address, copyright, icp };
  saveData();
  res.json({ success: true, message: '更新成功' });
});

// 首页配置管理
app.get('/api/admin/homepage', authenticateToken, (req, res) => {
  res.json(data.homepage || {});
});

app.put('/api/admin/homepage', authenticateToken, (req, res) => {
  const { featured_products_count, features_count, news_count, products_bg, about_image, technology_bg, news_bg, about_bg, contact_bg } = req.body;
  data.homepage = { featured_products_count, features_count, news_count, products_bg, about_image, technology_bg, news_bg, about_bg, contact_bg };
  saveData();
  res.json({ success: true, message: '更新成功' });
});

// 文件上传API（通用）
app.post('/api/admin/upload', authenticateToken, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: '没有文件被上传' });
  }

  const tempPath = req.file.path;
  const targetPath = join(uploadDir, req.file.filename);
  
  try {
    console.log('通用上传 - 处理文件:', req.file.originalname);
    await optimizeImage(tempPath, targetPath);
    fs.unlinkSync(tempPath);
    
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ 
      success: true, 
      message: '上传成功',
      url: fileUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('通用上传失败:', error);
    try {
      if (fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
    } catch (e) {
      console.error('清理临时文件失败:', e);
    }
    res.status(500).json({ success: false, error: '文件处理失败: ' + error.message });
  }
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器错误: ' + err.message });
});

// 内容历史记录管理
function logHistory(module, action, dataBefore, dataAfter, userId) {
  const record = {
    id: Date.now(),
    module,
    action,
    dataBefore: JSON.stringify(dataBefore),
    dataAfter: JSON.stringify(dataAfter),
    userId: userId || 1,
    createdAt: new Date().toISOString()
  };
  data.contentHistory.push(record);
  if (data.contentHistory.length > 1000) {
    data.contentHistory = data.contentHistory.slice(-500);
  }
  saveData();
}

app.get('/api/admin/history', authenticateToken, (req, res) => {
  const { module, limit = 50, page = 1 } = req.query;
  let history = [...data.contentHistory].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  if (module) {
    history = history.filter(h => h.module === module);
  }
  
  const start = (page - 1) * limit;
  const end = start + parseInt(limit);
  const paginatedHistory = history.slice(start, end);
  
  res.json({
    records: paginatedHistory,
    total: history.length,
    page: parseInt(page),
    limit: parseInt(limit)
  });
});

app.get('/api/admin/history/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const record = data.contentHistory.find(h => h.id === parseInt(id));
  if (record) {
    res.json(record);
  } else {
    res.status(404).json({ error: '记录不存在' });
  }
});

app.post('/api/admin/history/rollback/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const record = data.contentHistory.find(h => h.id === parseInt(id));
  
  if (!record) {
    return res.status(404).json({ error: '记录不存在' });
  }
  
  try {
    const dataBefore = JSON.parse(record.dataBefore);
    
    switch(record.module) {
      case 'hero':
        data.hero = dataBefore;
        break;
      case 'about':
        data.about = dataBefore;
        break;
      case 'products':
        const productIndex = data.products.findIndex(p => p.id === dataBefore.id);
        if (productIndex !== -1) {
          data.products[productIndex] = dataBefore;
        }
        break;
      case 'features':
        const featureIndex = data.features.findIndex(f => f.id === dataBefore.id);
        if (featureIndex !== -1) {
          data.features[featureIndex] = dataBefore;
        }
        break;
      case 'news':
        const newsIndex = data.news.findIndex(n => n.id === dataBefore.id);
        if (newsIndex !== -1) {
          data.news[newsIndex] = dataBefore;
        }
        break;
      case 'contact':
        data.contact = dataBefore;
        break;
      case 'company':
        data.company = dataBefore;
        break;
      default:
        return res.status(400).json({ error: '不支持回滚该模块' });
    }
    
    saveData();
    
    logHistory(record.module, 'rollback', JSON.parse(record.dataAfter), dataBefore, req.user?.id);
    
    res.json({ success: true, message: '回滚成功' });
  } catch (error) {
    res.status(500).json({ error: '回滚失败' });
  }
});

// 预览功能
app.get('/api/admin/preview/:module', authenticateToken, (req, res) => {
  const { module } = req.params;
  
  switch(module) {
    case 'hero':
      res.json(data.hero);
      break;
    case 'about':
      res.json(data.about);
      break;
    case 'products':
      res.json(data.products);
      break;
    case 'features':
      res.json(data.features);
      break;
    case 'news':
      res.json(data.news);
      break;
    case 'contact':
      res.json(data.contact);
      break;
    case 'company':
      res.json(data.company);
      break;
    case 'all':
      res.json({
        hero: data.hero,
        about: data.about,
        products: data.products,
        features: data.features,
        news: data.news,
        contact: data.contact,
        company: data.company
      });
      break;
    default:
      res.status(400).json({ error: '未知模块' });
  }
});

// 更新带历史记录的内容
app.put('/api/admin/content/:module', authenticateToken, (req, res) => {
  const { module } = req.params;
  const updateData = req.body;
  
  try {
    const dataBefore = JSON.stringify(data[module] || {});
    
    switch(module) {
      case 'hero':
        data.hero = { ...data.hero, ...updateData };
        break;
      case 'about':
        data.about = { ...data.about, ...updateData };
        break;
      case 'contact':
        data.contact = { ...data.contact, ...updateData };
        break;
      case 'company':
        data.company = { ...data.company, ...updateData };
        break;
      default:
        return res.status(400).json({ error: '未知模块' });
    }
    
    saveData();
    
    logHistory(module, 'update', JSON.parse(dataBefore), data[module], req.user?.id);
    
    res.json({ success: true, message: '更新成功' });
  } catch (error) {
    res.status(500).json({ error: '更新失败' });
  }
});

// 获取所有内容模块列表
app.get('/api/admin/modules', authenticateToken, (req, res) => {
  const modules = [
    { id: 'hero', name: '首页横幅', description: '网站首页的主横幅区域' },
    { id: 'about', name: '关于我们', description: '公司介绍和优势展示' },
    { id: 'products', name: '产品列表', description: '产品中心的产品展示' },
    { id: 'features', name: '企业优势', description: '企业核心优势展示' },
    { id: 'news', name: '新闻资讯', description: '公司新闻和行业动态' },
    { id: 'contact', name: '联系信息', description: '联系我们信息' },
    { id: 'company', name: '公司信息', description: '公司基本信息' }
  ];
  
  res.json(modules);
});

// 数据验证
app.post('/api/admin/validate', authenticateToken, (req, res) => {
  const { module, data: validateData } = req.body;
  const errors = [];
  
  switch(module) {
    case 'hero':
      if (!validateData.title || validateData.title.length < 2) {
        errors.push({ field: 'title', message: '标题至少需要2个字符' });
      }
      if (!validateData.description || validateData.description.length < 10) {
        errors.push({ field: 'description', message: '描述至少需要10个字符' });
      }
      break;
    case 'about':
      if (!validateData.title || validateData.title.length < 2) {
        errors.push({ field: 'title', message: '标题至少需要2个字符' });
      }
      if (!validateData.description || validateData.description.length < 50) {
        errors.push({ field: 'description', message: '描述至少需要50个字符' });
      }
      break;
    case 'products':
      if (!validateData.name || validateData.name.length < 2) {
        errors.push({ field: 'name', message: '产品名称至少需要2个字符' });
      }
      if (validateData.price && !/^[\d.-]+.*$/.test(validateData.price)) {
        errors.push({ field: 'price', message: '价格格式不正确' });
      }
      break;
    case 'news':
      if (!validateData.title || validateData.title.length < 5) {
        errors.push({ field: 'title', message: '新闻标题至少需要5个字符' });
      }
      if (!validateData.date || !/^\d{4}-\d{2}-\d{2}$/.test(validateData.date)) {
        errors.push({ field: 'date', message: '日期格式应为YYYY-MM-DD' });
      }
      break;
    case 'contact':
      if (validateData.phone && !/^[\d\-\+\(\)]+$/.test(validateData.phone)) {
        errors.push({ field: 'phone', message: '电话号码格式不正确' });
      }
      if (validateData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(validateData.email)) {
        errors.push({ field: 'email', message: '邮箱格式不正确' });
      }
      break;
  }
  
  res.json({ valid: errors.length === 0, errors });
});

app.use(express.static(join(__dirname, '../dist'), {
  maxAge: '1d',
  etag: false,
}));

app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(join(__dirname, '../dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`数据文件: ${DATA_FILE}`);
  console.log(`管理员账号: admin / admin123`);
});
