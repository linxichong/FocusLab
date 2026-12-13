# FocusLab 技术架构设计

-   文档版本：v1.0
-   对应产品：FocusLab
-   架构原则：前端优先、Local-first、模块边界清晰、避免过度设计

## 1. 技术选型

  层次          技术                       用途
  ------------- -------------------------- -----------------------------------
  构建工具      Vite                       开发服务器与生产构建
  UI            React + TypeScript         组件化界面与类型约束
  样式          Tailwind CSS               快速构建一致的视觉系统
  路由          React Router               页面导航（首页、训练、结果、历史、设置）
  状态管理      React state + useReducer   训练状态机，引擎以纯函数 reducer 驱动
  UI 基础组件   shadcn/ui（按需）          Dialog、Button、Select 等基础组件
  动效          Motion                     页面与交互动画
  图表          Recharts                   历史成绩趋势
  本地数据库    Dexie.js + IndexedDB       持久化训练记录
  简单偏好      localStorage               主题与少量设置
  单元测试      Vitest                     训练引擎、计时、统计逻辑测试
  组件测试      React Testing Library      关键交互测试
  E2E           Playwright                 完整训练流程与响应式验证
  部署          Cloudflare Pages（建议）   静态 Web App 托管

具体依赖版本在项目初始化时选择稳定版本，并提交 lockfile。

## 2. 总体架构

``` text
Browser
  |
  +-- React UI
  |     +-- Dashboard
  |     +-- Schulte Training
  |     +-- Result
  |     +-- History
  |     +-- Settings
  |
  +-- Application / Hooks
  |     +-- Training Controller
  |     +-- Settings Controller
  |
  +-- Domain
  |     +-- Schulte Engine
  |     +-- Timer
  |     +-- Statistics
  |
  +-- Infrastructure
        +-- Dexie / IndexedDB
        +-- localStorage
```

V1 不需要服务端 API、用户认证或云数据库。所有训练记录仅保存在当前浏览器的本地存储中。

## 3. 模块职责

### 3.1 UI Layer

负责页面布局、视觉组件、无障碍属性和用户交互呈现。UI
不直接实现随机算法或统计规则。

### 3.2 Schulte Engine

纯 TypeScript 领域模块，负责：

-   生成 1..N² 的随机排列；
-   判断点击是否命中当前目标；
-   推进目标数字；
-   维护错误次数与完成状态。

引擎应尽量保持纯函数或显式状态转换，便于单元测试。同一事件内的多次点击必须基于最新状态判定（见第 6 节并发规则）。

### 3.3 Timer

负责训练时间计算：

-   使用 `performance.now()` 获取单调时间；
-   第一次有效点击（数字 1）时启动；
-   暂停时记录暂停时刻；
-   恢复时累计暂停时长；
-   完成时计算有效总时长。

禁止通过 `setInterval` 每秒累加 elapsed time。定时器只允许触发 UI 显示刷新。

页面进入后台（`visibilitychange`）时自动暂停，等同于用户点击暂停；返回后不自动恢复。系统休眠期间 `performance.now()` 可能不推进，此时的时间同样不计入（以实际可见时间为准）。

### 3.4 Statistics

负责从原始训练记录计算：

-   个人最佳；
-   平均用时；
-   最近成绩；
-   按日期聚合的趋势数据；
-   按网格尺寸过滤的数据。

统计函数应是独立、可测试的纯函数，位于 `src/features/schulte/` 之外的 `src/lib/stats/`（不依赖 React 或 Dexie）。

### 3.5 Persistence

使用 Dexie 封装 IndexedDB，UI 和领域逻辑不得直接操作数据库表。

## 4. 建议目录结构

``` text
focuslab/
├── public/
│   ├── icons/
│   └── manifest.webmanifest
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   └── router.tsx
│   ├── components/
│   │   ├── layout/
│   │   ├── common/
│   │   └── charts/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── schulte/
│   │   │   ├── components/
│   │   │   │   ├── engine/        # 引擎纯函数与 reducer
│   │   │   ├── timer/         # 基于 performance.now 的计时
│   │   │   ├── hooks/
│   │   │   └── types/
│   │   ├── result/
│   │   ├── history/
│   │   └── settings/
│   ├── services/
│   │   └── database/
│   ├── hooks/
│   ├── lib/
│   │   └── stats/             # 纯统计函数
│   └── styles/
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   └── TASKS.md
├── package.json
├── vite.config.ts
└── README.md
```

## 5. 核心领域类型

``` ts
export type GridSize = 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface TrainingRecord {
  id: string;
  gridSize: GridSize;
  durationMs: number;
  errorCount: number;
  completedAt: string; // ISO 8601
  clickIntervalsMs?: number[]; // 相邻正确点击间隔，共 N²−1 个
}

export type TrainingStatus =
  | "ready"
  | "running"
  | "paused"
  | "completed";
```

训练过程中的临时状态与持久化成绩记录应分离。不要把 React
组件状态直接当作数据库模型。

## 6. 训练状态机

``` text
READY
  | first valid click (number 1)
  v
RUNNING <------ resume ------ PAUSED
  |                            ^
  | pause                      |
  +----------------------------+
  |
  | final valid click
  v
COMPLETED
```

补充规则：

-   READY 状态下点击非 1 的数字计为错误，不启动计时，不推进目标（与 PRD 4.2 一致）。
-   RUNNING 状态下点击当前目标数字才推进。
-   PAUSED 状态下不接受网格点击，且网格数字必须隐藏（防止不计时地找数字）。
-   COMPLETED 状态下忽略后续点击。
-   重开应创建全新随机矩阵并重置本轮状态。
-   退出未完成训练不保存成绩；退出前需二次确认。
-   刷新页面会丢失进行中的训练（不恢复、不保存）。结果页通过记录 `id` 从数据库读取，不依赖路由 state。

并发规则：点击判定在 reducer 内同步完成，基于当前状态而非 React 批处理后的快照。同一帧内的重复点击通过 reducer 的目标数字校验自然去重。触屏使用 `pointerdown` 处理，并设置 `touch-action: manipulation` 减少延迟。

## 7. 随机矩阵生成

使用 Fisher–Yates shuffle：

1.  创建数组 `[1, 2, ..., N*N]`；
2.  从数组末尾向前遍历；
3.  在当前索引及之前的范围内随机选择一个索引；
4.  交换两个元素。

这样可保证每个数字只出现一次，并在随机源均匀的前提下得到均匀排列。随机函数可注入，便于测试。

## 8. 计时实现约束

计时数据应基于时间戳差值，而不是计数器累加。

概念示例：

``` ts
interface TimerState {
  startedAt: number | null;
  pausedAt: number | null;
  accumulatedPauseMs: number;
}

function getElapsedMs(state: TimerState, now: number): number {
  if (state.startedAt === null) return 0;

  const end = state.pausedAt ?? now;
  return Math.max(
    0,
    end - state.startedAt - state.accumulatedPauseMs
  );
}
```

恢复时将本次暂停时长累加到 `accumulatedPauseMs`。完成时固定最终
`durationMs`，之后不再变化。

## 9. 数据持久化

Dexie 数据库建议：

-   数据库名：`focuslab-db`
-   表：`trainingRecords`
-   主键：`id`
-   索引：`completedAt`、`gridSize`、`[gridSize+completedAt]`
-   版本迁移：每次改动表结构都新增 Dexie `version(n)` 并提供 `upgrade`，不修改已发布版本。

持久化：启动时调用 `navigator.storage.persist()`。若未获批准，设置页显示"建议定期导出备份"提示。

导出 JSON 顶层包含 `schemaVersion` 字段，导入时据此决定兼容策略（V1 仅导出，不提供导入）。

主题设置放入 localStorage，例如 `focuslab-theme`。读取失败或数据库不可用时需提供可理解的错误提示。

## 10. 统计口径

-   有效记录：`completedAt` 存在的全部记录，不因错误次数排除。
-   个人最佳：同一 `gridSize` 下最小 `durationMs`。
-   平均用时：同一 `gridSize` 下所有有效记录的平均 `durationMs`。
-   趋势图：按本地时区日期分组（`completedAt` 存为 UTC，展示和分组前转换）；每日取平均 `durationMs`；默认选择一个网格尺寸。
-   "今日"概况同样按本地时区判定。
-   准确率 = `N² / (N² + errorCount)`，其中 N² 固定为正确点击数（含数字 1）。
-   不同网格尺寸的用时不直接排名或比较。
-   结果页差值基于本局保存前的历史最佳；若本局刷新纪录，显示"新纪录"。

## 11. 关键测试

### Engine

-   生成数组长度正确；
-   数字范围完整且不重复；
-   正确点击推进目标；
-   错误点击不推进目标；
-   最后一个数字点击后完成；
-   随机源注入后结果可预测。

### Timer

-   首次有效点击启动；
-   暂停时间不计入；
-   多次暂停/恢复正确；
-   完成后时间固定；
-   系统时钟变化不影响基于 performance.now 的计时；
-   后台切换触发自动暂停，返回后不自动恢复；
-   READY 状态下点击非 1 不启动计时。

### Statistics

-   个人最佳、平均用时、趋势聚合在不同网格尺寸下相互隔离；
-   本地时区日期分组正确（含跨 UTC 午夜的记录）；
-   空数组、单条记录的边界输出正确。

### Persistence

-   完成训练后记录写入并可读回；
-   清除记录后数据库为空；
-   导出 JSON 合法且包含 `schemaVersion`；
-   数据库异常时错误被捕获并可向 UI 报告。

### Integration / E2E

-   首页开始训练并完成一局；
-   错误点击计数正确；
-   暂停后点击无效；
-   重开重置状态；
-   完成记录写入 IndexedDB；
-   刷新后历史仍存在；
-   手机视口可操作；
-   页面切后台后计时仍正确。

## 12. 非功能要求

-   首屏尽量轻量，避免引入不必要的大型依赖。
-   网格点击反馈应即时，不等待数据库写入。
-   数据库写入在完成阶段异步执行，并处理失败。
-   组件应支持键盘焦点与基本屏幕阅读器语义；网格格子可通过方向键移动焦点，并为每个格子提供数字的 `aria-label`。
-   尊重 `prefers-reduced-motion`。
-   不采集或上传个人训练数据。
