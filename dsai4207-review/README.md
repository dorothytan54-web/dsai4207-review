# DSAI4207 期末刷题复习站

面向 `DSAI4207 Introduction to Large Language Model` 的纯静态刷题网站。

## 这个站点的定位

题库 **201 题**，全部为 **改写题（57）或扩充题（144）**，不收录 Practice Exam 原题。
Practice Exam 本身已经是一份复习资料，本站专门补它之外的知识点盲区。

- 四大板块：判断题 68 / 单选题 55 / 多选题 46 / 计算与简答 32
- 覆盖 Lecture 1–11 全部章节
- 每题：英文题干 + 中文题干 + 中英双语知识点提示；作答后展开中英双语详解
- **数学公式用 KaTeX 排版**：`x_1:T`、`x_<t`、`product of`、`√d_k`、`θ`、`∏`、`≤` 等纯文本记号会自动转成规范的上下标、分数与希腊字母，无需手工改题库
- 错题本、收藏、学习进度、按 Lecture 筛选、全文搜索、模拟考试
- 进度保存在浏览器 `localStorage`，不需要账号、不需要数据库

## 目录结构

```
dsai4207-review/
├── index.html                   # 入口
├── styles.css                   # 样式
├── app.js                       # 交互逻辑
├── assets/
│   ├── questions-tf.js          # 判断题
│   ├── questions-single.js      # 单选题
│   ├── questions-multiple.js    # 多选题
│   ├── questions-calc.js        # 计算与简答题
│   └── math.js                  # 纯文本数学记号 -> KaTeX 公式
└── vercel.json                  # Vercel 配置
```

纯静态文件，没有构建步骤、没有环境变量、没有后端 API key。

### 公式渲染是怎么做的

- `index.html` 从 jsDelivr 引入 KaTeX 的 CSS/JS（`@0.16.11`），没有 npm 依赖、没有打包步骤。
- `assets/math.js` 在渲染前把题库里的纯文本记号转换成 `$...$` 行内公式，例如：
  - `p(x_1:T) = product of p(x_t | x_<t)` → `$p(x_{1:T}) = \prod_t p(x_t \mid x_{<t})$`
  - `链式法则 p(x₁:T)=∏p(x_t|x_<t)` → `$p(x_{1:T}) = \prod p(x_t \mid x_{<t})$`
  - `√d_k`、`θ`、`λθ`、`QK^T`、`≤`、`≈`、`←` 等同样自动转换
- `app.js` 在每次渲染后遍历文本节点，把 `$...$` 交给 KaTeX 排版；普通文字和 HTML 属性不受影响。
- 想新增转换规则，只改 `assets/math.js` 里的规则表（`apply(...)` 那些行），不要直接改题库文本。
- 如果 CDN 加载失败，页面会退回显示原始文本，不会白屏。

**改完后的操作**：只需要 `git add . && git commit -m "math rendering" && git push`，Vercel 会自动重新部署。本地直接双击 `index.html` 也能看到效果（需联网加载 KaTeX CDN）。

## 部署到 GitHub + Vercel（自动部署）

### 1. 建 GitHub 仓库

1. 打开 <https://github.com/new>
2. Repository name 填 `dsai4207-review`（或任意名字）
3. 选 **Public**（免费自动部署需要公开；私有仓库需 Vercel Pro）
4. **不要**勾选 "Add a README file"、`.gitignore`、license —— 保持空仓库
5. 点 **Create repository**

### 2. 上传文件

在本目录执行（把 `<你的用户名>` 换成实际用户名）：

```bash
git init
git add .
git commit -m "DSAI4207 review site"
git branch -M main
git remote add origin https://github.com/<你的用户名>/dsai4207-review.git
git push -u origin main
```

也可以直接在 GitHub 网页上点 **uploading an existing file**，把整个目录里的文件拖进去。

### 3. 导入 Vercel

1. 打开 <https://vercel.com/new>
2. 用 GitHub 账号登录（首次会要求授权 Vercel 访问仓库，只选这一个仓库即可）
3. 在 "Import Git Repository" 列表里选 `dsai4207-review`，点 **Import**
4. **Framework Preset** 选 **Other**
5. Root Directory 保持 `./`，Build Command 留空，Output Directory 保持默认
6. 不需要 Environment Variables
7. 点 **Deploy**

约 30 秒后拿到 `https://dsai4207-review-xxx.vercel.app` 形式的链接。

### 4. 自动更新

之后每次改完题库：

```bash
git add .
git commit -m "update question bank"
git push
```

Vercel 会自动重新构建并更新线上站点，无需手动操作。

## 常见问题

**Q：需要 Neon 数据库或 DeepSeek API key 吗？**
不需要。这个站是纯静态刷题站，进度存在本机浏览器。`review-site/` 那个带数据库和 AI 出题的通用版本是另一个项目，两者互不影响。

**Q：WorkBuddy 链接和 Vercel 链接有什么区别？**
WorkBuddy 分享链接开箱即用，但它是备份发布；Vercel 链接绑定你自己的 GitHub 仓库，改完 `git push` 就自动更新，适合长期维护。

**Q：为什么有的题答案位置看着很整齐？**
单选题的 A/B/C/D 答案位置做过均衡（14/14/14/13），避免猜题偏差；选项顺序和解析里的字母引用是同步的。

**Q：进度会跨设备同步吗？**
不会。`localStorage` 是按浏览器+域名存的，换设备或换链接都要重新开始。
