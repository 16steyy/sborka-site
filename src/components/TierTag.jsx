export function TierTag({ tier, limit }) {
  if (tier) {
    return (
      <span className={`tier tier-${tier}`} title={`После беты: тариф ${tier === 'pro' ? 'Pro' : 'Ultra'}`}>
        {tier === 'pro' ? 'Pro' : 'Ultra'}
      </span>
    );
  }
  if (limit) {
    return (
      <span className="tier tier-limit" title={`После беты. ${limit}, в Pro полностью`}>
        {limit}
      </span>
    );
  }
  return null;
}
