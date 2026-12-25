import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Download,
  LayoutGrid,
  ListChecks,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { BODY_PARTS, BODY_PART_MAP } from './data/bodyParts';
import { DIFFICULTY_LABELS, EXERCISES } from './data/exercises';
import { BodyPartId, BodySide, Difficulty, Exercise, ExerciseGoal } from './types/fitness';
import { BodyMap } from './components/BodyMap';
import { BodyPartGrid } from './components/BodyPartGrid';
import { ExerciseCard } from './components/ExerciseCard';
import { ExerciseDetailModal } from './components/ExerciseDetailModal';

type TabKey = 'map' | 'parts' | 'all';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const GOALS: ExerciseGoal[] = ['引き締め', '筋力アップ', '姿勢・ケア', '脂肪燃焼'];

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('map');
  const [bodySide, setBodySide] = useState<BodySide>('front');
  const [selectedPart, setSelectedPart] = useState<BodyPartId>('abs');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [goalFilter, setGoalFilter] = useState<ExerciseGoal | 'all'>('all');
  const [allPartFilter, setAllPartFilter] = useState<BodyPartId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installDismissed, setInstallDismissed] = useState(false);

  const exerciseSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const exerciseCounts = useMemo(() => {
    const counts = {} as Record<BodyPartId, number>;
    BODY_PARTS.forEach((p) => {
      counts[p.id] = EXERCISES.filter((ex) => ex.bodyPartId === p.id).length;
    });
    return counts;
  }, []);

  const currentBodyPart = BODY_PART_MAP[selectedPart];

  const selectedPartExercises = useMemo(() => {
    return EXERCISES.filter((ex) => {
      if (ex.bodyPartId !== selectedPart) return false;
      if (difficultyFilter !== 'all' && ex.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [selectedPart, difficultyFilter]);

  const filteredAllExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (allPartFilter !== 'all' && ex.bodyPartId !== allPartFilter) return false;
      if (difficultyFilter !== 'all' && ex.difficulty !== difficultyFilter) return false;
      if (goalFilter !== 'all' && ex.goal !== goalFilter) return false;
      if (!q) return true;
      const partName = BODY_PART_MAP[ex.bodyPartId].name.toLowerCase();
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.englishName.toLowerCase().includes(q) ||
        ex.summary.toLowerCase().includes(q) ||
        partName.includes(q) ||
        ex.targetMuscles.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [allPartFilter, difficultyFilter, goalFilter, searchQuery]);

  const handleSelectPartFromMap = (partId: BodyPartId) => {
    setSelectedPart(partId);
    setDifficultyFilter('all');
    const part = BODY_PART_MAP[partId];
    if (part.side === 'front' || part.side === 'back') {
      setBodySide(part.side);
    }
  };

  const handleSelectPartFromGrid = (partId: BodyPartId) => {
    setSelectedPart(partId);
    setDifficultyFilter('all');
    const part = BODY_PART_MAP[partId];
    if (part.side === 'front' || part.side === 'back') {
      setBodySide(part.side);
    }
    window.setTimeout(() => {
      exerciseSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleJumpToBodyPart = (partId: BodyPartId) => {
    handleSelectPartFromMap(partId);
    setActiveTab('map');
    window.setTimeout(() => {
      exerciseSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleInstallApp = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallEvent(null);
    }
  };

  return (
    <div className="app-shell">
      <div className="ambient-sky" aria-hidden="true" />

      {/* Top Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-badge">
              <Sun size={20} strokeWidth={2.4} />
            </div>
            <div>
              <h1 className="brand-name">FreshFit</h1>
              <p className="brand-sub">部位から選べるフィットネスガイド</p>
            </div>
          </div>

          {/* Desktop Navigation Pills */}
          <nav className="desktop-nav" aria-label="メインメニュー">
            <button
              type="button"
              className={`desktop-nav-btn ${activeTab === 'map' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('map')}
            >
              <User size={16} />
              <span>ボディマップ</span>
            </button>
            <button
              type="button"
              className={`desktop-nav-btn ${activeTab === 'parts' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('parts')}
            >
              <LayoutGrid size={16} />
              <span>部位一覧</span>
            </button>
            <button
              type="button"
              className={`desktop-nav-btn ${activeTab === 'all' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              <ListChecks size={16} />
              <span>すべての運動</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        {/* Optional Android PWA Install Prompt Banner */}
        {installEvent && !installDismissed && (
          <div className="install-banner">
            <div className="install-banner-text">
              <Download size={18} />
              <span>ホーム画面に追加するとアプリのようにすぐ開けます</span>
            </div>
            <div className="install-banner-actions">
              <button
                type="button"
                className="install-action-btn"
                onClick={handleInstallApp}
              >
                追加する
              </button>
              <button
                type="button"
                className="install-dismiss-btn"
                onClick={() => setInstallDismissed(true)}
                aria-label="閉じる"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: BODY MAP */}
        {activeTab === 'map' && (
          <div className="map-layout">
            <div className="map-column">
              <BodyMap
                side={bodySide}
                onSideChange={setBodySide}
                selectedPart={selectedPart}
                onSelectPart={handleSelectPartFromMap}
                exerciseCounts={exerciseCounts}
              />
            </div>

            <section className="exercises-column" ref={exerciseSectionRef}>
              {/* Selected Body Part Hero Banner */}
              <div
                className="selected-part-banner"
                style={{
                  borderColor: `${currentBodyPart.accentColor}33`,
                  background: `linear-gradient(135deg, #FFFFFF 0%, ${currentBodyPart.softBg} 100%)`,
                }}
              >
                <div className="selected-part-top">
                  <span
                    className="selected-part-chip"
                    style={{
                      backgroundColor: currentBodyPart.accentColor,
                    }}
                  >
                    <Activity size={13} />
                    選択中の部位
                  </span>
                  <span className="selected-part-count">
                    全{exerciseCounts[selectedPart]}種目
                  </span>
                </div>
                <h2 className="selected-part-name">{currentBodyPart.name}</h2>
                <p className="selected-part-tagline">{currentBodyPart.tagline}</p>
                <p className="selected-part-desc">{currentBodyPart.description}</p>
              </div>

              {/* Difficulty Filter Pills */}
              <div className="filter-row" role="group" aria-label="難易度で絞り込み">
                {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={`filter-pill ${difficultyFilter === level ? 'is-active' : ''}`}
                    onClick={() => setDifficultyFilter(level)}
                  >
                    {level === 'all' ? 'すべて' : DIFFICULTY_LABELS[level]}
                  </button>
                ))}
              </div>

              {/* Exercise List */}
              {selectedPartExercises.length > 0 ? (
                <div className="exercise-list">
                  {selectedPartExercises.map((exercise) => (
                    <ExerciseCard
                      key={exercise.id}
                      exercise={exercise}
                      onSelect={setSelectedExercise}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Sparkles size={24} />
                  <p>この難易度の運動はありません。「すべて」を選ぶと全種目が見られます。</p>
                  <button
                    type="button"
                    className="reset-filter-btn"
                    onClick={() => setDifficultyFilter('all')}
                  >
                    すべて表示する
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: BODY PARTS LIST */}
        {activeTab === 'parts' && (
          <div className="parts-view">
            <div className="section-intro">
              <p className="section-eyebrow">BODY PARTS</p>
              <h2 className="section-heading">鍛えたい・ケアしたい部位を選ぶ</h2>
              <p className="section-sub">
                部位をタップすると、下のエリアにおすすめの運動が表示されます。
              </p>
            </div>

            <BodyPartGrid
              selectedPart={selectedPart}
              exerciseCounts={exerciseCounts}
              onSelectPart={handleSelectPartFromGrid}
            />

            <section className="parts-exercises-block" ref={exerciseSectionRef}>
              <div className="parts-exercises-head">
                <div>
                  <h3 className="parts-exercises-title">
                    {currentBodyPart.name}のおすすめ運動
                  </h3>
                  <p className="parts-exercises-sub">{currentBodyPart.tagline}</p>
                </div>
                <button
                  type="button"
                  className="goto-map-link"
                  onClick={() => setActiveTab('map')}
                >
                  ボディマップで見る
                </button>
              </div>

              <div className="exercise-list">
                {EXERCISES.filter((ex) => ex.bodyPartId === selectedPart).map((exercise) => (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    onSelect={setSelectedExercise}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: ALL EXERCISES */}
        {activeTab === 'all' && (
          <div className="all-view">
            <div className="section-intro">
              <p className="section-eyebrow">ALL EXERCISES</p>
              <h2 className="section-heading">すべての運動から探す</h2>
              <p className="section-sub">
                キーワードや目的・難易度から、今日の気分に合った種目をすぐ探せます。
              </p>
            </div>

            {/* Search Input */}
            <div className="search-box">
              <Search size={18} className="search-icon" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="種目名・部位・筋肉名で検索（例：プランク、お尻）"
                className="search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="検索をクリア"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Body part horizontal scroll chips */}
            <div className="filter-scroll" role="group" aria-label="部位で絞り込み">
              <button
                type="button"
                className={`filter-pill ${allPartFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setAllPartFilter('all')}
              >
                すべての部位
              </button>
              {BODY_PARTS.map((part) => (
                <button
                  key={part.id}
                  type="button"
                  className={`filter-pill ${allPartFilter === part.id ? 'is-active' : ''}`}
                  onClick={() => setAllPartFilter(part.id)}
                >
                  {part.shortName}
                </button>
              ))}
            </div>

            {/* Goal + Difficulty filters */}
            <div className="filter-scroll" role="group" aria-label="目的で絞り込み">
              <button
                type="button"
                className={`filter-pill soft ${goalFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setGoalFilter('all')}
              >
                すべての目的
              </button>
              {GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`filter-pill soft ${goalFilter === g ? 'is-active' : ''}`}
                  onClick={() => setGoalFilter(g)}
                >
                  {g}
                </button>
              ))}
            </div>

            <div className="results-bar">
              <span>{filteredAllExercises.length}件の運動が見つかりました</span>
              {(allPartFilter !== 'all' ||
                goalFilter !== 'all' ||
                difficultyFilter !== 'all' ||
                searchQuery) && (
                <button
                  type="button"
                  className="clear-all-btn"
                  onClick={() => {
                    setAllPartFilter('all');
                    setGoalFilter('all');
                    setDifficultyFilter('all');
                    setSearchQuery('');
                  }}
                >
                  条件をリセット
                </button>
              )}
            </div>

            {filteredAllExercises.length > 0 ? (
              <div className="exercise-list exercise-list-grid">
                {filteredAllExercises.map((exercise) => (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    showBodyPartBadge
                    onSelect={setSelectedExercise}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Search size={24} />
                <p>条件に一致する運動が見つかりませんでした。</p>
                <button
                  type="button"
                  className="reset-filter-btn"
                  onClick={() => {
                    setAllPartFilter('all');
                    setGoalFilter('all');
                    setDifficultyFilter('all');
                    setSearchQuery('');
                  }}
                >
                  条件をリセットする
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav" aria-label="ボトムナビゲーション">
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'map' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('map')}
        >
          <User size={20} />
          <span>ボディマップ</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'parts' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('parts')}
        >
          <LayoutGrid size={20} />
          <span>部位一覧</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'all' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <ListChecks size={20} />
          <span>すべて</span>
        </button>
      </nav>

      {/* Exercise Detail Sheet / Modal */}
      <ExerciseDetailModal
        exercise={selectedExercise}
        onClose={() => setSelectedExercise(null)}
        onJumpToBodyPart={handleJumpToBodyPart}
      />
    </div>
  );
}

export default App;
