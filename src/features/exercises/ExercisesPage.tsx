import { Link } from 'react-router-dom';

const exercises = [
  { to: '/train', title: '舒尔特方格', desc: '按顺序找数字，训练视觉搜索与专注力。' },
  {
    to: '/exercises/stroop',
    title: 'Stroop 颜色干扰',
    desc: '忽略文字含义，点击文字颜色，训练抑制控制。',
  },
  {
    to: '/exercises/nback',
    title: 'N-back 工作记忆',
    desc: '判断当前字母是否与 2 个字母之前相同。',
  },
  { to: '/exercises/reaction', title: '反应速度', desc: '看到信号后尽快点击，记录反应时间。' },
  {
    to: '/exercises/dual',
    title: '颜色/字母双任务',
    desc: '根据提示判断颜色或字母，训练任务切换。',
  },
];

export function ExercisesPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">练习中心</h1>
        <p className="mt-2 text-sm text-muted">选择一种练习，训练不同的前额叶认知能力。</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {exercises.map((e) => (
          <li
            key={e.title}
            className="rounded-card border border-border bg-surface p-5 shadow-card"
          >
            <h2 className="text-base font-medium">{e.title}</h2>
            <p className="mt-1 text-sm text-muted">{e.desc}</p>
            {e.to === '#' ? (
              <span className="mt-4 inline-block text-sm text-muted">即将推出</span>
            ) : (
              <Link to={e.to} className="mt-4 inline-block text-sm text-accent hover:underline">
                开始练习
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
