import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import ClaimCard from '../../components/ClaimCard';

const PRIORITY = {
  FNOL: 0,
  UNDER_REVIEW: 1,
  APPROVED: 2,
  REJECTED: 3,
  CLOSED: 4,
};

export default function ClaimsQueue() {
  const { currentUser, claims, updateClaimStatus } = useApp();
  const [error, setError] = useState('');

  const sorted = [...claims].sort(
    (a, b) => (PRIORITY[a.status] ?? 9) - (PRIORITY[b.status] ?? 9)
  );

  function act(claimId, newStatus) {
    const res = updateClaimStatus(claimId, newStatus, currentUser.id);
    setError(res.success ? '' : res.error);
  }

  return (
    <div>
      <h1 className="page-title">Claims Queue</h1>
      <p className="page-subtitle">
        Prioritized claims — new FNOL claims first.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {sorted.length === 0 ? (
        <div className="empty-state card">No claims in the queue.</div>
      ) : (
        <div className="card-grid grid-2">
          {sorted.map((c) => (
            <ClaimCard key={c.claim_id} claim={c} showCustomer>
              <div className="flex-gap">
                {c.status === 'FNOL' && (
                  <button
                    className="btn btn-primary"
                    onClick={() => act(c.claim_id, 'UNDER_REVIEW')}
                  >
                    Start Review
                  </button>
                )}
                {c.status === 'UNDER_REVIEW' && (
                  <>
                    <button
                      className="btn btn-success"
                      onClick={() => act(c.claim_id, 'APPROVED')}
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => act(c.claim_id, 'REJECTED')}
                    >
                      Reject
                    </button>
                  </>
                )}
                {c.status === 'APPROVED' && (
                  <button
                    className="btn btn-secondary"
                    onClick={() => act(c.claim_id, 'CLOSED')}
                  >
                    Close Claim
                  </button>
                )}
                {(c.status === 'REJECTED' || c.status === 'CLOSED') && (
                  <span className="text-muted">Read only</span>
                )}
              </div>
            </ClaimCard>
          ))}
        </div>
      )}
    </div>
  );
}
