"use client";

import { useEffect, useMemo, useState } from "react";

type PlanItem = {
  id: string;
  time: string;
  title: string;
  description: string;
  done: boolean;
};

type DayPlan = {
  id: string;
  label: string;
  area: string;
  items: PlanItem[];
};

type PackingItem = {
  id: string;
  name: string;
  checked: boolean;
};

type BudgetItem = {
  id: string;
  label: string;
  value: number;
};

type Participant = {
  id: string;
  name: string;
};

const STORAGE_KEY = "travel-dashboard-state-v3";

type TravelState = {
  tripTitle: string;
  activeDay: number;
  days: DayPlan[];
  packingItems: PackingItem[];
  budgetItems: BudgetItem[];
  participants: Participant[];
};

const initialState: TravelState = {
  tripTitle: "旅行プラン",
  activeDay: 0,
  days: [
    {
      id: "day-1",
      label: "1日目",
      area: "未設定",
      items: [
        {
          id: "plan-1",
          time: "08:30",
          title: "出発",
          description: "内容を入力してください。",
          done: false,
        },
        {
          id: "plan-2",
          time: "12:00",
          title: "昼食",
          description: "内容を入力してください。",
          done: false,
        },
      ],
    },
    {
      id: "day-2",
      label: "2日目",
      area: "未設定",
      items: [
        {
          id: "plan-3",
          time: "09:00",
          title: "観光",
          description: "内容を入力してください。",
          done: false,
        },
      ],
    },
  ],
  packingItems: [
    { id: "pack-1", name: "財布・身分証", checked: false },
    { id: "pack-2", name: "充電器", checked: false },
    { id: "pack-3", name: "モバイルバッテリー", checked: false },
  ],
  budgetItems: [
    { id: "budget-1", label: "交通費", value: 0 },
    { id: "budget-2", label: "宿泊費", value: 0 },
    { id: "budget-3", label: "食費", value: 0 },
  ],
  participants: [
    { id: "member-1", name: "参加者1" },
    { id: "member-2", name: "参加者2" },
  ],
};

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function percent(done: number, total: number) {
  if (total === 0) return 0;
  return Math.round((done / total) * 100);
}

export default function Home() {
  const [state, setState] = useState<TravelState>(initialState);
  const [mounted, setMounted] = useState(false);

  const activeDay = state.days[state.activeDay];

  useEffect(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<TravelState>;

      setState({
        tripTitle:
          typeof parsed.tripTitle === "string"
            ? parsed.tripTitle
            : initialState.tripTitle,
        activeDay:
          typeof parsed.activeDay === "number"
            ? parsed.activeDay
            : initialState.activeDay,
        days: Array.isArray(parsed.days) ? parsed.days : initialState.days,
        packingItems: Array.isArray(parsed.packingItems)
          ? parsed.packingItems
          : initialState.packingItems,
        budgetItems: Array.isArray(parsed.budgetItems)
          ? parsed.budgetItems
          : initialState.budgetItems,
        participants: Array.isArray(parsed.participants)
          ? parsed.participants
          : initialState.participants,
      });
    }
  } catch {
    // 壊れた保存データは無視
  } finally {
    setMounted(true);
  }
}, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, mounted]);

  const totalBudget = useMemo(() => {
    return state.budgetItems.reduce((sum, item) => sum + item.value, 0);
  }, [state.budgetItems]);

  const currentDoneCount = useMemo(() => {
    return activeDay?.items.filter((item) => item.done).length ?? 0;
  }, [activeDay]);

  const allPlanItems = useMemo(() => {
    return state.days.flatMap((day) => day.items);
  }, [state.days]);

  const allDoneCount = useMemo(() => {
    return allPlanItems.filter((item) => item.done).length;
  }, [allPlanItems]);

  const packingDoneCount = useMemo(() => {
    return state.packingItems.filter((item) => item.checked).length;
  }, [state.packingItems]);

  const updateTripTitle = (value: string) => {
    setState((prev) => ({
      ...prev,
      tripTitle: value,
    }));
  };

  const updateActiveDay = (dayIndex: number) => {
    setState((prev) => ({
      ...prev,
      activeDay: dayIndex,
    }));
  };

  const updateDayField = (
    dayIndex: number,
    field: "label" | "area",
    value: string
  ) => {
    setState((prev) => {
      const nextDays = [...prev.days];
      nextDays[dayIndex] = {
        ...nextDays[dayIndex],
        [field]: value,
      };
      return { ...prev, days: nextDays };
    });
  };

  const addDay = () => {
    setState((prev) => ({
      ...prev,
      days: [
        ...prev.days,
        {
          id: makeId("day"),
          label: `${prev.days.length + 1}日目`,
          area: "未設定",
          items: [],
        },
      ],
      activeDay: prev.days.length,
    }));
  };

  const deleteDay = (dayIndex: number) => {
    if (state.days.length === 1) return;
    setState((prev) => {
      const nextDays = prev.days.filter((_, index) => index !== dayIndex);
      return {
        ...prev,
        days: nextDays,
        activeDay: Math.min(prev.activeDay, nextDays.length - 1),
      };
    });
  };

  const togglePlanDone = (dayIndex: number, itemId: string) => {
    setState((prev) => {
      const nextDays = prev.days.map((day, index) => {
        if (index !== dayIndex) return day;
        return {
          ...day,
          items: day.items.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item
          ),
        };
      });
      return { ...prev, days: nextDays };
    });
  };

  const updatePlanField = (
    dayIndex: number,
    itemId: string,
    field: "time" | "title" | "description",
    value: string
  ) => {
    setState((prev) => {
      const nextDays = prev.days.map((day, index) => {
        if (index !== dayIndex) return day;
        return {
          ...day,
          items: day.items.map((item) =>
            item.id === itemId ? { ...item, [field]: value } : item
          ),
        };
      });
      return { ...prev, days: nextDays };
    });
  };

  const addPlanItem = (dayIndex: number) => {
    setState((prev) => {
      const nextDays = [...prev.days];
      nextDays[dayIndex] = {
        ...nextDays[dayIndex],
        items: [
          ...nextDays[dayIndex].items,
          {
            id: makeId("plan"),
            time: "10:00",
            title: "新しい予定",
            description: "内容を入力してください。",
            done: false,
          },
        ],
      };
      return { ...prev, days: nextDays };
    });
  };

  const deletePlanItem = (dayIndex: number, itemId: string) => {
    setState((prev) => {
      const nextDays = [...prev.days];
      nextDays[dayIndex] = {
        ...nextDays[dayIndex],
        items: nextDays[dayIndex].items.filter((item) => item.id !== itemId),
      };
      return { ...prev, days: nextDays };
    });
  };

  const updateBudgetField = (
    itemId: string,
    field: "label" | "value",
    value: string
  ) => {
    setState((prev) => ({
      ...prev,
      budgetItems: prev.budgetItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              [field]: field === "value" ? Math.max(0, Number(value) || 0) : value,
            }
          : item
      ),
    }));
  };

  const addBudgetItem = () => {
    setState((prev) => ({
      ...prev,
      budgetItems: [
        ...prev.budgetItems,
        {
          id: makeId("budget"),
          label: "新しい費目",
          value: 0,
        },
      ],
    }));
  };

  const deleteBudgetItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      budgetItems: prev.budgetItems.filter((item) => item.id !== itemId),
    }));
  };

  const togglePacking = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      packingItems: prev.packingItems.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const updatePackingName = (itemId: string, value: string) => {
    setState((prev) => ({
      ...prev,
      packingItems: prev.packingItems.map((item) =>
        item.id === itemId ? { ...item, name: value } : item
      ),
    }));
  };

  const addPackingItem = () => {
    setState((prev) => ({
      ...prev,
      packingItems: [
        ...prev.packingItems,
        {
          id: makeId("pack"),
          name: "新しい持ち物",
          checked: false,
        },
      ],
    }));
  };

  const deletePackingItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      packingItems: prev.packingItems.filter((item) => item.id !== itemId),
    }));
  };

  const updateParticipantName = (participantId: string, value: string) => {
    setState((prev) => ({
      ...prev,
      participants: prev.participants.map((participant) =>
        participant.id === participantId
          ? { ...participant, name: value }
          : participant
      ),
    }));
  };

  const addParticipant = () => {
    setState((prev) => ({
      ...prev,
      participants: [
        ...prev.participants,
        {
          id: makeId("member"),
          name: `参加者${prev.participants.length + 1}`,
        },
      ],
    }));
  };

  const deleteParticipant = (participantId: string) => {
    setState((prev) => ({
      ...prev,
      participants: prev.participants.filter(
        (participant) => participant.id !== participantId
      ),
    }));
  };

  const resetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(initialState);
  };

  if (!activeDay) return null;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#1e293b,_#0f172a_55%,_#020617_100%)] text-white">
      <div className="mx-auto max-w-7xl px-6 py-10 md:px-10">
        <section className="rounded-[32px] border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur-xl md:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="mb-3 inline-block rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1 text-sm text-cyan-200">
                TRAVEL DESIGN DASHBOARD
              </p>

              <div className="max-w-2xl">
                <InputBlock
                  label="旅行タイトル"
                  value={state.tripTitle}
                  onChange={updateTripTitle}
                />
              </div>

            </div>

            <div className="rounded-[28px] border border-white/10 bg-black/20 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-300">状態</p>
                  <h2 className="text-xl font-semibold">サマリー</h2>
                </div>
                <button
                  type="button"
                  onClick={resetAll}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm transition hover:bg-white/10"
                >
                  リセット
                </button>
              </div>

              <div className="mt-5 space-y-5">
                <ProgressRow
                  label="現在の日程"
                  done={currentDoneCount}
                  total={activeDay.items.length}
                />
                <ProgressRow
                  label="旅行全体"
                  done={allDoneCount}
                  total={allPlanItems.length}
                />
                <ProgressRow
                  label="持ち物"
                  done={packingDoneCount}
                  total={state.packingItems.length}
                />
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-300">合計予算</p>
                  <p className="mt-1 text-2xl font-bold">
                    ¥{totalBudget.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-300">参加人数</p>
                  <p className="mt-1 text-2xl font-bold">
                    {state.participants.length}人
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <section className="rounded-[28px] border border-white/10 bg-white/10 p-6 shadow-xl backdrop-blur-xl">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p className="text-sm text-slate-300">Participants</p>
                  <h2 className="text-2xl font-semibold">参加者</h2>
                </div>
                <button
                  type="button"
                  onClick={addParticipant}
                  className="rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-300/20"
                >
                  + 参加者追加
                </button>
              </div>

              <div className="space-y-3">
                {state.participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[1fr_auto]"
                  >
                    <InputBlock
                      label="参加者名"
                      value={participant.name}
                      onChange={(value) =>
                        updateParticipantName(participant.id, value)
                      }
                    />
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => deleteParticipant(participant.id)}
                        className="w-full rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-3 text-sm text-red-200 transition hover:bg-red-400/20"
                      >
                        削除
                      </button>
                    </div>
                  </div>
                ))}

                {state.participants.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-6 text-center text-slate-300">
                    参加者がいません。
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-[28px] border border-white/10 bg-white/10 p-6 shadow-xl backdrop-blur-xl">
              <div className="mb-4 flex flex-wrap gap-3">
                {state.days.map((day, index) => (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => updateActiveDay(index)}
                    className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                      index === state.activeDay
                        ? "bg-white text-slate-900 shadow-lg"
                        : "bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={addDay}
                  className="rounded-2xl border border-dashed border-cyan-300/40 bg-cyan-300/10 px-4 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-300/20"
                >
                  + 日程追加
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <InputBlock
                  label="日程ラベル"
                  value={activeDay.label}
                  onChange={(value) =>
                    updateDayField(state.activeDay, "label", value)
                  }
                />
                <InputBlock
                  label="エリア"
                  value={activeDay.area}
                  onChange={(value) =>
                    updateDayField(state.activeDay, "area", value)
                  }
                />
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => deleteDay(state.activeDay)}
                  className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-200 transition hover:bg-red-400/20"
                >
                  この日程を削除
                </button>
              </div>
            </section>

            <section className="rounded-[28px] border border-white/10 bg-white/10 p-6 shadow-xl backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-cyan-200">{activeDay.area}</p>
                  <h2 className="text-2xl font-semibold">{activeDay.label}の予定</h2>
                </div>
                <button
                  type="button"
                  onClick={() => addPlanItem(state.activeDay)}
                  className="rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-300/20"
                >
                  + 予定追加
                </button>
              </div>

              <div className="space-y-4">
                {activeDay.items.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-3xl border p-5 transition ${
                      item.done
                        ? "border-cyan-300/40 bg-cyan-300/10"
                        : "border-white/10 bg-black/20"
                    }`}
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => togglePlanDone(state.activeDay, item.id)}
                        className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                          item.done
                            ? "bg-cyan-300 text-slate-900"
                            : "bg-white/10 text-slate-100 hover:bg-white/20"
                        }`}
                      >
                        {item.done ? "完了済み" : "未完了"}
                      </button>

                      <button
                        type="button"
                        onClick={() => deletePlanItem(state.activeDay, item.id)}
                        className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-200 transition hover:bg-red-400/20"
                      >
                        削除
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-[140px_1fr]">
                      <InputBlock
                        label="時間"
                        value={item.time}
                        onChange={(value) =>
                          updatePlanField(state.activeDay, item.id, "time", value)
                        }
                      />
                      <InputBlock
                        label="タイトル"
                        value={item.title}
                        onChange={(value) =>
                          updatePlanField(state.activeDay, item.id, "title", value)
                        }
                      />
                    </div>

                    <div className="mt-4">
                      <TextAreaBlock
                        label="説明"
                        value={item.description}
                        onChange={(value) =>
                          updatePlanField(
                            state.activeDay,
                            item.id,
                            "description",
                            value
                          )
                        }
                      />
                    </div>
                  </div>
                ))}

                {activeDay.items.length === 0 && (
                  <div className="rounded-3xl border border-dashed border-white/15 bg-black/20 p-8 text-center text-slate-300">
                    予定がありません。右上の「予定追加」で作成してください。
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-[28px] border border-white/10 bg-white/10 p-6 shadow-xl backdrop-blur-xl">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p className="text-sm text-slate-300">Budget</p>
                  <h2 className="text-2xl font-semibold">予算</h2>
                </div>
                <button
                  type="button"
                  onClick={addBudgetItem}
                  className="rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-300/20"
                >
                  + 費目追加
                </button>
              </div>

              <div className="space-y-4">
                {state.budgetItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="grid gap-3 md:grid-cols-[1fr_160px_auto]">
                      <InputBlock
                        label="費目"
                        value={item.label}
                        onChange={(value) =>
                          updateBudgetField(item.id, "label", value)
                        }
                      />
                      <NumberInputBlock
                        label="金額"
                        value={item.value}
                        onChange={(value) =>
                          updateBudgetField(item.id, "value", value)
                        }
                      />
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => deleteBudgetItem(item.id)}
                          className="w-full rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-3 text-sm text-red-200 transition hover:bg-red-400/20"
                        >
                          削除
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 h-2 rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-cyan-300 to-blue-500 transition-all"
                        style={{
                          width:
                            totalBudget > 0
                              ? `${(item.value / totalBudget) * 100}%`
                              : "0%",
                        }}
                      />
                    </div>
                  </div>
                ))}

                {state.budgetItems.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-6 text-center text-slate-300">
                    予算項目がありません。
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-[28px] border border-white/10 bg-white/10 p-6 shadow-xl backdrop-blur-xl">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p className="text-sm text-slate-300">Packing</p>
                  <h2 className="text-2xl font-semibold">持ち物</h2>
                </div>
                <button
                  type="button"
                  onClick={addPackingItem}
                  className="rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-300/20"
                >
                  + 持ち物追加
                </button>
              </div>

              <div className="space-y-3">
                {state.packingItems.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 transition ${
                      item.checked
                        ? "border-cyan-300/30 bg-cyan-300/10"
                        : "border-white/10 bg-black/20"
                    }`}
                  >
                    <div className="mb-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => togglePacking(item.id)}
                        className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                          item.checked
                            ? "bg-cyan-300 text-slate-900"
                            : "bg-white/10 text-slate-100 hover:bg-white/20"
                        }`}
                      >
                        {item.checked ? "準備済み" : "未準備"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePackingItem(item.id)}
                        className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-200 transition hover:bg-red-400/20"
                      >
                        削除
                      </button>
                    </div>

                    <InputBlock
                      label="持ち物名"
                      value={item.name}
                      onChange={(value) => updatePackingName(item.id, value)}
                    />
                  </div>
                ))}

                {state.packingItems.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-6 text-center text-slate-300">
                    持ち物がありません。
                  </div>
                )}
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

function ProgressRow({
  label,
  done,
  total,
}: {
  label: string;
  done: number;
  total: number;
}) {
  const value = percent(done, total);

  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span>{label}</span>
        <span>
          {done} / {total}
        </span>
      </div>
      <div className="h-2 rounded-full bg-white/10">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-cyan-300 to-blue-500 transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function InputBlock({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40"
      />
    </label>
  );
}

function NumberInputBlock({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40"
      />
    </label>
  );
}

function TextAreaBlock({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40"
      />
    </label>
  );
}