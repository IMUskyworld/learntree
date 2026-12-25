/**
 * 内置示例树（DEVELOPMENT.md §2.1「样例」）。
 * 用紧凑规格描述，build() 负责展开成合法 Node —— 这样示例数据本身也走同一套校验。
 *
 * 规格字段：t=title, s=status, h=hint, n=note, a=AI 来源, children=子节点
 */

import { createTree } from "./tree.js";
import { getLanguage } from "./i18n.js";

const RAG = {
  title: "学会 RAG",
  rootNote: "目标：能给一个小知识库做出可评估的检索增强问答",
  collapsed: ["切分策略"],
  children: [
    {
      t: "文档入库",
      s: "doing",
      children: [
        {
          t: "解析：PDF/HTML/Markdown 各自的坑",
          children: [
            { t: "扫描件 PDF 要不要先 OCR", s: "done" },
            { t: "HTML 的导航栏怎么在解析阶段丢掉", s: "done" },
            { t: "表格在纯文本里怎么保住结构", h: "试试 markdown 化 + 保留表头" },
          ],
        },
        {
          t: "切分策略",
          children: [
            { t: "chunk 大小按字符还是按 token", s: "done" },
            { t: "重叠率（overlap）设多少、为什么", s: "done" },
            { t: "按标题层级递归切分 vs 固定窗口", h: "LangChain 的 RecursiveCharacterTextSplitter" },
            { t: "中文句子边界怎么判", a: true },
            { t: "表格和代码块要不要单独成块", a: true },
          ],
        },
        {
          t: "元数据设计",
          children: [
            { t: "来源、章节、时间戳分别存哪里", s: "doing" },
            { t: "过滤检索怎么用元数据缩小范围", h: "先过滤再算相似度，成本差别很大" },
          ],
        },
      ],
    },
    {
      t: "向量化",
      children: [
        {
          t: "embedding 模型选型",
          children: [
            { t: "中文场景下 BGE / m3e / OpenAI 的差别", s: "done" },
            { t: "MTEB 榜单能信多少", h: "注意评测集与自己的语料分布差异" },
            { t: "维度越高一定越好吗", a: true },
          ],
        },
        { t: "query 与 doc 用同一个向量空间吗", h: "非对称检索要不要加前缀" },
        { t: "长文档超过 512 token 怎么截断不丢关键信息", a: true },
        { t: "向量归一化与余弦/内积的关系", s: "done" },
      ],
    },
    {
      t: "检索",
      children: [
        {
          t: "索引结构",
          children: [
            { t: "HNSW 的参数 M / efConstruction 在调什么", s: "done" },
            { t: "IVF-PQ 什么时候比 HNSW 划算", h: "内存预算和召回的取舍" },
            { t: "千万级向量要不要上分布式", a: true },
          ],
        },
        { t: "混合检索：BM25 + 向量怎么融合分数", h: "RRF 是个便宜的起点", s: "doing" },
        { t: "重排序（rerank）值不值得加延迟", a: true },
      ],
    },
    {
      t: "生成",
      children: [
        { t: "上下文里怎么放引用标记", s: "done" },
        { t: "检索内容冲突时提示词如何要求模型拒答", a: true },
        { t: "上下文超长时压缩还是截断", h: "先量一下实际分布" },
      ],
    },
    {
      t: "评估",
      note: "目前最卡的一层：不知道从哪测起",
      children: [
        { t: "标注一批「问题 → 相关段落」的gold数据", s: "todo" },
        { t: "Recall@k / MRR / nDCG 分别回答什么问题", a: true },
        { t: "端到端答案质量与检索指标的相关性", h: "别只看检索指标" },
        { t: "离线评估与线上真实提问的差距", a: true },
      ],
    },
    {
      t: "工程与运维",
      children: [
        { t: "文档更新后向量索引的增量重建", s: "done" },
        { t: "缓存哪一层：embedding、检索还是答案", a: true },
        { t: "怎么防止一次脏数据把索引整体带偏", h: "入库前的 schema 校验 + 抽样人检" },
      ],
    },
  ],
};

const NOTE_TO_PUBLISH = {
  title: "把这三个月的学习笔记整理成博客",
  collapsed: [],
  children: [
    { t: "盘点有哪些值得写", children: [
      { t: "列出踩过的坑清单", s: "done" },
      { t: "哪些坑是别人已经写烂了的", s: "done" },
      { t: "只剩我自己视角的题目", a: true },
    ] },
    { t: "写作工具链", children: [
      { t: "图床与截图怎么办", s: "doing" },
      { t: "代码高亮与主题", h: "静态站生成器自带就够" },
    ] },
    { t: "发布与反馈", children: [
      { t: "标题怎么写得不像教程", a: true },
      { t: "要不要留反馈入口", s: "todo" },
    ] },
  ],
};

const EMPTY_TEMPLATE = {
  title: "（空树模板）从一句困惑开始",
  children: [{ t: "我到底想搞明白什么", h: "把困惑写成一个可判断真假的问句" }],
};

const RAG_EN = {
  title: "Learn RAG",
  rootNote: "Goal: build an evaluable retrieval-augmented QA system over a small knowledge base",
  collapsed: ["Chunking strategy"],
  children: [
    {
      t: "Document ingestion",
      s: "doing",
      children: [
        {
          t: "Parsing: pitfalls of PDF/HTML/Markdown",
          children: [
            { t: "Should scanned PDFs be OCR'd first", s: "done" },
            { t: "How to drop HTML navigation during parsing", s: "done" },
            { t: "How to keep table structure in plain text", h: "Try markdown + keep the header row" },
          ],
        },
        {
          t: "Chunking strategy",
          children: [
            { t: "Chunk size by characters or by tokens", s: "done" },
            { t: "What overlap ratio to use, and why", s: "done" },
            { t: "Recursive split by heading vs fixed windows", h: "LangChain's RecursiveCharacterTextSplitter" },
            { t: "How to detect sentence boundaries in Chinese", a: true },
            { t: "Should tables and code blocks be separate chunks", a: true },
          ],
        },
        {
          t: "Metadata design",
          children: [
            { t: "Where to store source, section and timestamp", s: "doing" },
            { t: "How metadata narrows retrieval before similarity", h: "Filter first: the cost difference is huge" },
          ],
        },
      ],
    },
    {
      t: "Embeddings",
      children: [
        {
          t: "Choosing an embedding model",
          children: [
            { t: "BGE vs m3e vs OpenAI for Chinese text", s: "done" },
            { t: "How much to trust the MTEB leaderboard", h: "Check whether its datasets match your corpus" },
            { t: "Is a higher dimension always better", a: true },
          ],
        },
        { t: "Should query and doc share one vector space", h: "Do asymmetric retrieval prompts need prefixes" },
        { t: "How to truncate 512+ token documents without losing key info", a: true },
        { t: "Normalisation vs cosine/inner-product similarity", s: "done" },
      ],
    },
    {
      t: "Retrieval",
      children: [
        {
          t: "Index structure",
          children: [
            { t: "What HNSW's M / efConstruction tune", s: "done" },
            { t: "When IVF-PQ beats HNSW", h: "The memory-budget vs recall trade-off" },
            { t: "Do tens of millions of vectors need distribution", a: true },
          ],
        },
        { t: "Hybrid retrieval: how to fuse BM25 and vector scores", h: "RRF is a cheap starting point", s: "doing" },
        { t: "Is reranking worth the added latency", a: true },
      ],
    },
    {
      t: "Generation",
      children: [
        { t: "How to place citation markers in context", s: "done" },
        { t: "Prompting the model to refuse when retrieved context conflicts", a: true },
        { t: "Compress or truncate when context is too long", h: "Measure the actual distribution first" },
      ],
    },
    {
      t: "Evaluation",
      note: "The current bottleneck: no idea where to start measuring",
      children: [
        { t: "Label a gold set of question → relevant passage pairs", s: "todo" },
        { t: "What Recall@k / MRR / nDCG each answer", a: true },
        { t: "Correlation between end-to-end answer quality and retrieval metrics", h: "Do not look at retrieval metrics alone" },
        { t: "Gap between offline evaluation and real online questions", a: true },
      ],
    },
    {
      t: "Engineering & operations",
      children: [
        { t: "Incremental index rebuild after document updates", s: "done" },
        { t: "Which layer to cache: embedding, retrieval or answers", a: true },
        { t: "How to stop one dirty record from skewing the index", h: "Schema validation at ingest + sampled human review" },
      ],
    },
  ],
};

const NOTE_TO_PUBLISH_EN = {
  title: "Turn the last three months of study notes into blog posts",
  collapsed: [],
  children: [
    { t: "Inventory what is worth writing", children: [
      { t: "List the pitfalls hit along the way", s: "done" },
      { t: "Which pitfalls are already over-written", s: "done" },
      { t: "Topics only I can tell from my own angle", a: true },
    ] },
    { t: "Writing toolchain", children: [
      { t: "What about image hosting and screenshots", s: "doing" },
      { t: "Code highlighting and theme", h: "The static-site generator already covers it" },
    ] },
    { t: "Publishing & feedback", children: [
      { t: "How to title posts so they do not read like tutorials", a: true },
      { t: "Should there be a feedback channel", s: "todo" },
    ] },
  ],
};

const EMPTY_TEMPLATE_EN = {
  title: "(Empty tree template) Start from one confusion",
  children: [{ t: "What exactly do I want to figure out", h: "Turn the confusion into a question with a true/false answer" }],
};

function flatten(spec) {
  return {
    title: spec.t,
    status: spec.s ?? "todo",
    source: spec.a ? "ai" : "user",
    hint: spec.h ?? "",
    note: spec.n ?? "",
    children: (spec.children ?? []).map((child) => flatten(child)),
  };
}

function buildSpec(spec, ctx) {
  const tree = createTree(
    {
      title: spec.title,
      root: {
        title: spec.title,
        note: spec.rootNote ?? "",
        children: spec.children.map((child) => flatten(child)),
      },
      collapsed: spec.collapsed ?? [],
    },
    ctx,
  );
  return titleCollapseToIds(tree, spec.collapsed ?? []);
}
/**
 * collapsed 在规格里用标题书写（便于人读），落库要换成 id。
 */
function titleCollapseToIds(tree, titles) {
  if (!titles.length) return tree;
  const wanted = new Set(titles);
  const ids = [];
  const walk = (node) => {
    if (wanted.has(node.title)) ids.push(node.id);
    for (const child of node.children) walk(child);
  };
  walk(tree.root);
  tree.collapsed = ids;
  return tree;
}

export function sampleTreeSpecs(lang = getLanguage()) {
  return lang === "en" ? [RAG_EN, NOTE_TO_PUBLISH_EN, EMPTY_TEMPLATE_EN] : [RAG, NOTE_TO_PUBLISH, EMPTY_TEMPLATE];
}

/** 返回三棵合法树：主示例 + 一个短树 + 一个近乎空的模板。 */
export function sampleTrees(ctx = {}, options = {}) {
  const lang = options.lang ?? getLanguage();
  return sampleTreeSpecs(lang).map((spec) => buildSpec(spec, ctx));
}

export function primarySampleTree(ctx = {}, options = {}) {
  const lang = options.lang ?? getLanguage();
  return buildSpec(lang === "en" ? RAG_EN : RAG, ctx);
}
