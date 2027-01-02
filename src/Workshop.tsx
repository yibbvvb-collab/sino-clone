import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { byId, weapons } from "./data/gameData";
import {
  type Account,
  type Counts,
  scaled,
  fmt,
  price,
  proceeds,
  levelOf,
  sell,
  upgrade,
} from "./inventory";
import { card } from "./cards";

export function Stats({
  w,
  next,
}: {
  w: ReturnType<typeof scaled>;
  next?: ReturnType<typeof scaled>;
}) {
  return (
    <div className="attributes">
      {(["pAtk", "mAtk", "pDef", "mDef", "basePower"] as const).map((k, i) => (
        <div key={k}>
          {["物攻", "魔攻", "物防", "魔防", "威力"][i]}
          <b>
            {fmt(w[k])}
            {next && <> → {fmt(next[k])}</>}
          </b>
        </div>
      ))}
    </div>
  );
}
export function Workshop({
  u,
  set,
}: {
  u: Account;
  set: Dispatch<SetStateAction<Account>>;
}) {
  const [sale, S] = useState(false),
    [id, I] = useState(""),
    [items, Q] = useState<Counts>({}),
    [confirm, C] = useState(false),
    [flash, F] = useState("");
  const locked = useRef(false);
  const { weaponLevels: levels, weaponStock: stock } = u;
  const list = weapons.filter((w) =>
    sale ? stock[w.id] : u.ownedWeaponIds.includes(w.id),
  );
  const lv = levelOf(levels, id),
    cost = lv * 200,
    sum = proceeds(items);
  function submit() {
    if (locked.current) return;
    locked.current = true;
    if (sale) {
      set((old) => sell(old, items));
      Q({});
      F("販售完成 · Gold +" + sum);
    } else {
      set((old) => upgrade(old, id, lv));
      F(byId[id].name + " · Lv." + (lv + 1));
      I("");
    }
    C(false);
  }
  return (
    <section className="workshop">
      <div className="twins">
        {["強化", "販售"].map((t, i) => (
          <button
            key={t}
            aria-pressed={sale === !!i}
            onClick={() => {
              S(!!i);
              Q({});
              F("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <b>Gold　{u.gold.toLocaleString()}</b>
      {flash && (
        <div className="shine" key={flash}>
          {flash}
        </div>
      )}
      <div className="stockList">
        {!list.length && (
          <div className="folio">
            {sale ? "目前沒有多餘武器可販售" : "尚未持有武器"}
          </div>
        )}
        {list.map((w) => {
          const n = items[w.id] ?? 0,
            l = levelOf(levels, w.id);
          function qty(k: number) {
            const a = { ...items };
            if (k) a[w.id] = k;
            else delete a[w.id];
            Q(a);
            F("");
          }
          function select() {
            if (sale) qty(n ? 0 : 1);
            else {
              I(w.id);
              F("");
            }
          }
          return (
            <div key={w.id} className="stockRow">
              <div>{card(w.id, select, false, !sale && l === 50)}</div>
              <button disabled={!sale && l === 50} onClick={select}>
                {w.name}
                <small>
                  {sale
                    ? "剩餘 " + stock[w.id] + " · 每件 " + price(w.id) + " Gold"
                    : "Lv." +
                      l +
                      "/50　" +
                      (l === 50 ? "已滿級" : 200 * l + " Gold")}
                </small>
              </button>
              {sale && (
                <>
                  <input
                    type="checkbox"
                    aria-label={w.name}
                    checked={!!n}
                    onChange={select}
                  />
                  <button disabled={!n} onClick={() => qty(n - 1)}>
                    −
                  </button>
                  {n}
                  <button
                    disabled={n >= stock[w.id]}
                    onClick={() => qty(n + 1)}
                  >
                    ＋
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
      {sale && (
        <button
          className="velvet"
          disabled={!sum}
          onClick={() => {
            locked.current = false;
            C(true);
          }}
        >
          確認販售 · Gold +{sum}
        </button>
      )}
      {(id || confirm) && (
        <aside className="folio">
          {id && (
            <>
              <h2>{byId[id].name}</h2>Lv.{lv} → Lv.{lv + 1}
              <Stats
                w={scaled(id, levels)}
                next={scaled(id, { ...levels, [id]: lv + 1 })}
              />
            </>
          )}
          {confirm ? (
            <>
              <b>
                {sale
                  ? "確定販售 " +
                    Object.values(items).reduce((a, b) => a + b, 0) +
                    " 件？ Gold +" +
                    sum
                  : "確定花費 " + cost + " Gold 強化？"}
              </b>
              <button className="velvet" onClick={submit}>
                {sale ? "確定出售" : "確定強化"}
              </button>
            </>
          ) : (
            <button
              disabled={u.gold < cost || lv >= 50}
              onClick={() => {
                locked.current = false;
                C(true);
              }}
            >
              {u.gold < cost ? "金幣不足" : "強化"} · {cost} Gold
            </button>
          )}
          <button
            onClick={() => {
              C(false);
              I("");
            }}
          >
            取消
          </button>
        </aside>
      )}
    </section>
  );
}
