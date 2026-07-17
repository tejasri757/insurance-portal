import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp, getStateMinPremium } from '../../context/AppContext';
import LobIcon from '../../components/LobIcon';
import {
  LINES_OF_BUSINESS,
  STATES,
  MAX_COVERAGE_LIMIT,
} from '../../data/initialState';
import { formatCurrency, formatLob } from '../../utils/format';

const STEPS = ['Coverage Type', 'Policy Details', 'Review & Submit'];

const LOB_DESCRIPTIONS = {
  AUTO: 'Vehicle collision, theft & liability',
  HOME: 'Dwelling, contents & liability',
  COMMERCIAL: 'Business property & liability',
  WORKERS_COMP: 'Employee injury coverage',
};

export default function NewQuote() {
  const { currentUser, createQuote } = useApp();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    line_of_business: '',
    state: '',
    coverage_limit: '',
    deductible: '',
    premium: '',
    effective_date: '',
    expiry_date: '',
  });
  const [result, setResult] = useState(null);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  // Real-time field-level validation for step 2.
  const errors = {};
  const coverage = Number(form.coverage_limit);
  const deductible = Number(form.deductible);
  const premium = Number(form.premium);
  const minPremium = form.state ? getStateMinPremium(form.state) : null;

  if (form.coverage_limit !== '') {
    if (!Number.isFinite(coverage) || coverage <= 0) {
      errors.coverage_limit = 'Coverage limit must be greater than 0.';
    } else if (coverage > MAX_COVERAGE_LIMIT) {
      errors.coverage_limit = `Coverage limit cannot exceed ${formatCurrency(
        MAX_COVERAGE_LIMIT
      )}.`;
    }
  }
  if (form.deductible !== '') {
    if (!Number.isFinite(deductible) || deductible < 0) {
      errors.deductible = 'Deductible must be 0 or greater.';
    } else if (form.coverage_limit !== '' && deductible >= coverage) {
      errors.deductible = 'Deductible must be less than the coverage limit.';
    }
  }
  if (form.premium !== '') {
    if (!Number.isFinite(premium) || premium <= 0) {
      errors.premium = 'Annual premium must be greater than 0.';
    } else if (minPremium && premium < minPremium) {
      errors.premium = `Below the ${form.state} minimum of $${minPremium}.`;
    }
  }
  if (form.effective_date && form.expiry_date) {
    const eff = new Date(form.effective_date);
    const exp = new Date(form.expiry_date);
    const minExpiry = new Date(eff);
    minExpiry.setFullYear(minExpiry.getFullYear() + 1);
    if (exp < minExpiry) {
      errors.expiry_date = 'Expiry date must be at least 1 year after start.';
    }
  }

  const step2Complete =
    form.state &&
    form.coverage_limit &&
    form.deductible !== '' &&
    form.premium &&
    form.effective_date &&
    form.expiry_date &&
    Object.keys(errors).length === 0;

  const monthlyPremium = premium / 12;
  const maxPayout = coverage - deductible;

  function handleSubmit() {
    const res = createQuote(form, currentUser.id);
    setResult(res);
  }

  return (
    <div>
      <h1 className="page-title">Start a New Quote</h1>
      <p className="page-subtitle">Get covered in three quick steps.</p>

      <div className="steps">
        {STEPS.map((label, i) => {
          const idx = i + 1;
          const state =
            idx < step ? 'done' : idx === step ? 'active' : '';
          return (
            <div className="step-wrap flex items-center" key={label} style={{ flex: 1 }}>
              <div className={`step ${state}`}>
                <div className="step-circle">{idx}</div>
                <span className="step-label">{label}</span>
              </div>
              {i < STEPS.length - 1 && <div className="step-divider" />}
            </div>
          );
        })}
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="card">
          <h3>Choose a coverage type</h3>
          <p className="text-muted mb-16">Select the line of business you want to insure.</p>
          <div className="coverage-grid">
            {LINES_OF_BUSINESS.map((lob) => (
              <button
                key={lob}
                type="button"
                className={`coverage-option${
                  form.line_of_business === lob ? ' selected' : ''
                }`}
                onClick={() => update('line_of_business', lob)}
              >
                <LobIcon lob={lob} className="coverage-option-icon" />
                <span>{formatLob(lob)}</span>
                <span className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 400 }}>
                  {LOB_DESCRIPTIONS[lob]}
                </span>
              </button>
            ))}
          </div>
          <div className="flex-gap mt-24">
            <button
              className="btn btn-primary"
              disabled={!form.line_of_business}
              onClick={() => setStep(2)}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="card">
          <div className="flex-between mb-16">
            <h3 style={{ margin: 0 }}>Policy Details</h3>
            <span className="badge badge-blue">
              {formatLob(form.line_of_business)}
            </span>
          </div>

          <div className="detail-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="state">State</label>
              <select
                id="state"
                className="form-select"
                value={form.state}
                onChange={(e) => update('state', e.target.value)}
              >
                <option value="">Select a state</option>
                {STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="coverage_limit">Coverage Limit ($)</label>
              <input
                id="coverage_limit"
                type="number"
                className="form-input"
                value={form.coverage_limit}
                onChange={(e) => update('coverage_limit', e.target.value)}
              />
              <div className="form-helper">Max $5,000,000</div>
              {errors.coverage_limit && (
                <div className="form-error">{errors.coverage_limit}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="deductible">Deductible ($)</label>
              <input
                id="deductible"
                type="number"
                className="form-input"
                value={form.deductible}
                onChange={(e) => update('deductible', e.target.value)}
              />
              <div className="form-helper">Must be less than coverage limit</div>
              {errors.deductible && (
                <div className="form-error">{errors.deductible}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="premium">Annual Premium ($)</label>
              <input
                id="premium"
                type="number"
                className="form-input"
                value={form.premium}
                onChange={(e) => update('premium', e.target.value)}
              />
              <div className="form-helper">
                State minimums: TX AUTO min $500, CA min $600, NY min $700, FL min $550
                {minPremium ? ` — ${form.state} min $${minPremium}` : ''}
              </div>
              {errors.premium && (
                <div className="form-error">{errors.premium}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="effective_date">Effective Date</label>
              <input
                id="effective_date"
                type="date"
                className="form-input"
                value={form.effective_date}
                onChange={(e) => update('effective_date', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="expiry_date">Expiry Date</label>
              <input
                id="expiry_date"
                type="date"
                className="form-input"
                value={form.expiry_date}
                onChange={(e) => update('expiry_date', e.target.value)}
              />
              <div className="form-helper">Minimum 1 year after start date</div>
              {errors.expiry_date && (
                <div className="form-error">{errors.expiry_date}</div>
              )}
            </div>
          </div>

          <div className="flex-gap mt-16">
            <button className="btn btn-secondary" onClick={() => setStep(1)}>
              Back
            </button>
            <button
              className="btn btn-primary"
              disabled={!step2Complete}
              onClick={() => setStep(3)}
            >
              Review Quote
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && !result?.success && (
        <div className="card">
          <h3>Review and Submit</h3>
          {result && !result.success && (
            <div className="alert alert-error">{result.error}</div>
          )}
          <div className="detail-grid mt-16">
            <Detail label="Coverage Type" value={formatLob(form.line_of_business)} />
            <Detail label="State" value={form.state} />
            <Detail label="Coverage Limit" value={formatCurrency(form.coverage_limit)} />
            <Detail label="Deductible" value={formatCurrency(form.deductible)} />
            <Detail label="Annual Premium" value={formatCurrency(form.premium)} />
            <Detail label="Monthly Premium" value={formatCurrency(monthlyPremium)} />
            <Detail label="Effective Date" value={form.effective_date} />
            <Detail label="Expiry Date" value={form.expiry_date} />
            <Detail label="Maximum Claim Payout" value={formatCurrency(maxPayout)} />
          </div>
          <div className="flex-gap mt-24">
            <button className="btn btn-secondary" onClick={() => setStep(2)}>
              Back
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              Submit Quote
            </button>
          </div>
        </div>
      )}

      {result?.success && (
        <div className="card">
          <div className="alert alert-success">
            Quote submitted successfully! Your policy ID is{' '}
            <strong>{result.policy_id}</strong> (status: QUOTE).
          </div>
          <Link to="/customer/policies" className="btn btn-primary">
            View My Policies
          </Link>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-item">
      <div className="detail-label">{label}</div>
      <div className="detail-value">{value}</div>
    </div>
  );
}
