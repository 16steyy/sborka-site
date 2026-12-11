import { useEffect, useState } from 'react';
import { comparison, plans } from '../data/pricing.js';
import { billingRequest, offerPrice } from '../data/checkout.js';

import { IconCheck, IconDash } from '../components/Icons.jsx';
import Checkout from '../components/Checkout.jsx';

function ComparisonValue({ value }) {
  if (value === true) return <><IconCheck className="yes" /><span className="sr-only">Есть</span></>;
  if (value === false) return <><IconDash className="no" /><span className="sr-only">Нет</span></>;
  return value;
}

export default function Pricing() {
  const [catalog, setCatalog] = useState(null);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [unavailablePlan, setUnavailablePlan] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    setCatalogError(false);
    billingRequest('/catalog', { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setCatalog(data);
    }).catch(() => {
      if (!controller.signal.aborted) setCatalogError(true);
    });
    return () => controller.abort();
  }, [catalogAttempt]);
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
              {plan.id !== 'free' && !catalog?.sales_enabled && (
                <div>
                  <button type="button" className="btn btn-primary" aria-label={`Купить ${plan.name}`}
                    onClick={() => setUnavailablePlan(plan.id)}>
                    Купить
                  </button>
                  <div role="status">{unavailablePlan === plan.id && <p>Оплата пока недоступна</p>}</div>
                </div>
              )}
            </article>
          );
        })}
      </section>

      <Checkout catalog={catalog} catalogError={catalogError} reloadCatalog={() => setCatalogAttempt((n) => n + 1)} />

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
