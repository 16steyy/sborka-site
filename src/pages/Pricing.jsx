import { useEffect, useRef, useState } from 'react';
import { comparison, plans } from '../data/pricing.js';
import { billingRequest, offerPrice } from '../data/checkout.js';

import { IconCheck, IconDash } from '../components/Icons.jsx';
import { clearToken, useSession } from '../lib/session.js';
import Checkout from '../components/Checkout.jsx';

function ComparisonValue({ value }) {
  if (value === true) return <><IconCheck className="yes" /><span className="sr-only">Есть</span></>;
  if (value === false) return <><IconDash className="no" /><span className="sr-only">Нет</span></>;
  return value;
}

export default function Pricing() {
  const token = useSession();
  const [result, setResult] = useState(null);
  const catalog = result?.token === token ? result.data : null;
  const [catalogError, setCatalogError] = useState(false);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [checkout, setCheckout] = useState(null);
  const dialog = useRef(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).has('order')) setCheckout({ plan: null });
  }, []);
  useEffect(() => {
    if (checkout) dialog.current.showModal();
  }, [checkout]);

  function closeCheckout() {
    setCheckout(null);
    const page = new URL(location.href);
    page.searchParams.delete('order');
    history.replaceState(history.state, '', page);
  }
  useEffect(() => {
    const controller = new AbortController();
    setCatalogError(false);
    billingRequest('/catalog', { token, signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ token, data });
    }).catch((failure) => {
      if (controller.signal.aborted) return;
      if (failure.status === 401 && token) clearToken(token);
      else setCatalogError(true);
    });
    return () => controller.abort();
  }, [catalogAttempt, token]);
  return (
    <div className="page">
      <header className="page-head wrap">
        <h1>Подписка</h1>
      </header>

      <section className="wrap plans" aria-label="Тарифы">
        {plans.map((plan) => {
          const offer = catalog?.offers.find((offer) => offer.plan === plan.id && offer.period === 'month');
          return (
            <article key={plan.id} className={`plan plan-${plan.id}`}>
              <h2>{plan.name}</h2>
              <p className="plan-price">
                <strong>{offer ? offerPrice(offer) : `${plan.price} ₽`}</strong> {plan.period}
              </p>
              <div className="plan-benefits">
                <p>{plan.lead}</p>
                <ul className="ticks">
                  {plan.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
              {plan.id !== 'free' && (
                <button type="button" className="btn btn-primary plan-buy" aria-haspopup="dialog"
                  onClick={() => setCheckout({ plan })}>
                  Купить {plan.name}
                </button>
              )}
            </article>
          );
        })}
      </section>

      <dialog ref={dialog} className="purchase-dialog" onClose={closeCheckout} aria-labelledby="purchase-title">
        {checkout && <>
          <header>
            <h2 id="purchase-title">{checkout.plan ? 'Купить ' + checkout.plan.name : 'Ваш заказ'}</h2>
            <button type="button" className="btn btn-ghost" onClick={() => dialog.current.close()} aria-label="Закрыть">×</button>
          </header>
          <Checkout selectedPlan={checkout.plan?.id} catalog={catalog} catalogError={catalogError}
            reloadCatalog={() => setCatalogAttempt((n) => n + 1)} />
        </>}
      </dialog>

      <section className="wrap compare" aria-labelledby="compare-title">
        <h2 id="compare-title">Сравнение по функциям</h2>
        <div className="compare-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Функция</th>
                {plans.map((plan) => <th key={plan.id} scope="col">{plan.name}</th>)}
              </tr>
            </thead>
            {comparison.map((category) => (
              <tbody key={category.id}>
                <tr className="cat">
                  <th colSpan={4} scope="colgroup">{category.title}</th>
                </tr>
                {category.rows.map(([feature, ...values]) => (
                  <tr key={feature}>
                    <th scope="row">{feature}</th>
                    {values.map((value, i) => (
                      <td key={plans[i].id}><ComparisonValue value={value} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>
    </div>
  );
}
