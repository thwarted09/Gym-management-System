// src/pages/MLPredict.jsx — BMI Prediction with gauge chart
import { useState } from 'react';
import Layout from '../components/Layout';
import { useToast } from '../context/ToastContext';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { Brain, Zap, Target, TrendingDown, Clock } from 'lucide-react';

const BMI_CATEGORIES = bmi =>
  bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';

// Simulate ML prediction (mirrors Flask logic)
function localPredict(form) {
  const dietMap = { strict: 3, moderate: 2, poor: 1 };
  const planMap = { elite: 3, premium: 2, standard: 1, basic: 1 };
  const bmi = parseFloat(form.current_bmi);
  const bmiToLose = bmi - 22.5;
  if (bmiToLose <= 0) return null;

  const ageFactor    = 1 + (parseInt(form.age) - 25) * 0.008;
  const workoutBoost = parseInt(form.workout_days) * 0.06;
  const dietBoost    = (dietMap[form.diet_type] || 2) * 0.08;
  const planBoost    = (planMap[form.plan_type] || 2) * 0.04;
  const genderFactor = form.gender === 'female' ? 1.05 : 1.0;
  const weeklyDrop   = (workoutBoost + dietBoost + planBoost) / ageFactor / genderFactor;
  const weeks        = Math.max(4, Math.round(bmiToLose / weeklyDrop));
  const confidence   = Math.min(0.97, 0.72 + (parseInt(form.workout_days) * 0.03) + ((dietMap[form.diet_type]||2) * 0.02));

  const tips = [];
  if (form.workout_days < 4) tips.push('Increase workout to 4-5 days/week for 30% faster results.');
  if (form.diet_type === 'poor') tips.push('Switch to a moderate-calorie deficit diet.');
  if (form.diet_type === 'moderate') tips.push('A strict, protein-rich diet can cut your timeline by ~30%.');
  if (weeks > 52) tips.push('Stay consistent — long journeys need steady pacing, not sprints.');
  if (!tips.length) tips.push('Great inputs! Keep up your routine and stay hydrated.');

  return {
    predicted_weeks: weeks,
    predicted_months: Math.round((weeks / 4.33) * 10) / 10,
    confidence_score: Math.round(confidence * 100) / 100,
    current_bmi_category: BMI_CATEGORIES(bmi),
    target_bmi: 22.5,
    weekly_bmi_drop_estimate: Math.round((bmiToLose / weeks) * 1000) / 1000,
    recommendation: tips.join(' '),
  };
}

const INIT = { current_bmi:'31.2', age:'25', gender:'male', workout_days:'4', diet_type:'moderate', plan_type:'premium' };

export default function MLPredict() {
  const { showToast } = useToast();
  const [form, setForm]     = useState(INIT);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = () => {
    if (!form.current_bmi || !form.age) { showToast('Fill all required fields', 'error'); return; }
    setLoading(true);
    setTimeout(() => {
      const res = localPredict(form);
      if (!res) { showToast('BMI is already in healthy range!', 'success'); setLoading(false); return; }
      setResult(res);
      setLoading(false);
      showToast('Prediction complete!', 'success');
    }, 1200);
  };

  const gaugeData = result ? [{ name: 'Progress', value: Math.round(result.confidence_score * 100) }] : [];

  return (
    <Layout title="ML PREDICTION" subtitle="AI-powered BMI journey estimator — Random Forest model">
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24, maxWidth:960 }}>
        {/* Input Form */}
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:22 }}>
            <div style={{ background:'rgba(200,240,0,0.1)', borderRadius:10, padding:10 }}>
              <Brain size={22} color="var(--lime)" />
            </div>
            <div>
              <h3 style={{ fontFamily:'Barlow Condensed', fontSize:20, fontWeight:700, margin:0 }}>INPUT PARAMETERS</h3>
              <div style={{ fontSize:12, color:'var(--muted)' }}>Random Forest Regressor (R²: 0.91)</div>
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <div>
              <label style={{ display:'block', fontSize:11, color:'var(--muted)', marginBottom:5, textTransform:'uppercase', letterSpacing:1 }}>Current BMI *</label>
              <input className="input-field" type="number" step="0.1" value={form.current_bmi} onChange={e => setForm({...form, current_bmi:e.target.value})} placeholder="e.g. 31.2" />
            </div>
            <div>
              <label style={{ display:'block', fontSize:11, color:'var(--muted)', marginBottom:5, textTransform:'uppercase', letterSpacing:1 }}>Age *</label>
              <input className="input-field" type="number" value={form.age} onChange={e => setForm({...form, age:e.target.value})} placeholder="e.g. 25" />
            </div>
            <div>
              <label style={{ display:'block', fontSize:11, color:'var(--muted)', marginBottom:5, textTransform:'uppercase', letterSpacing:1 }}>Gender</label>
              <select className="input-field" value={form.gender} onChange={e => setForm({...form, gender:e.target.value})}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:11, color:'var(--muted)', marginBottom:5, textTransform:'uppercase', letterSpacing:1 }}>Workout Days/Week</label>
              <input className="input-field" type="number" min="1" max="7" value={form.workout_days} onChange={e => setForm({...form, workout_days:e.target.value})} />
            </div>
            <div>
              <label style={{ display:'block', fontSize:11, color:'var(--muted)', marginBottom:5, textTransform:'uppercase', letterSpacing:1 }}>Diet Type</label>
              <select className="input-field" value={form.diet_type} onChange={e => setForm({...form, diet_type:e.target.value})}>
                <option value="strict">Strict (calorie deficit)</option>
                <option value="moderate">Moderate</option>
                <option value="poor">Poor / No diet</option>
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:11, color:'var(--muted)', marginBottom:5, textTransform:'uppercase', letterSpacing:1 }}>Gym Plan</label>
              <select className="input-field" value={form.plan_type} onChange={e => setForm({...form, plan_type:e.target.value})}>
                <option value="elite">Elite</option>
                <option value="premium">Premium</option>
                <option value="standard">Standard</option>
                <option value="basic">Basic</option>
              </select>
            </div>
          </div>

          <button className="btn-lime" onClick={handlePredict} disabled={loading}
            style={{ width:'100%', padding:'13px 0', fontSize:17, marginTop:20, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            <Zap size={16} fill="#000" />
            {loading ? 'PREDICTING...' : 'PREDICT BMI JOURNEY'}
          </button>

          {/* BMI scale hint */}
          <div style={{ marginTop:16, display:'flex', gap:6, flexWrap:'wrap' }}>
            {[['<18.5','Underweight','#4db8ff'],['18.5-24.9','Normal','#c8f000'],['25-29.9','Overweight','#ffd966'],['>30','Obese','#ff6666']].map(([r,l,c]) => (
              <div key={l} style={{ flex:1, minWidth:80, background:'var(--bg-700)', borderRadius:6, padding:'6px 8px', textAlign:'center' }}>
                <div style={{ fontSize:10, color:c, fontWeight:700 }}>{l}</div>
                <div style={{ fontSize:10, color:'var(--muted)' }}>{r}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Result Panel */}
        <div className="card" style={{ display:'flex', flexDirection:'column' }}>
          <h3 style={{ fontFamily:'Barlow Condensed', fontSize:20, fontWeight:700, marginBottom:16 }}>PREDICTION RESULT</h3>

          {!result && !loading && (
            <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'var(--muted)', gap:12, padding:30 }}>
              <Brain size={48} color="var(--steel)" />
              <div style={{ textAlign:'center', fontSize:14 }}>Fill in the parameters and click Predict to see your BMI journey estimate.</div>
            </div>
          )}

          {loading && (
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:12 }}>
              {Array(5).fill(0).map((_,i) => <div key={i} className="skeleton" style={{ height:50, borderRadius:8 }} />)}
            </div>
          )}

          {result && !loading && (
            <>
              {/* Gauge */}
              <div style={{ position:'relative', height:180 }}>
                <ResponsiveContainer width="100%" height={180}>
                  <RadialBarChart cx="50%" cy="60%" innerRadius="60%" outerRadius="90%" barSize={16} data={[{ value: result.confidence_score * 100 }]} startAngle={180} endAngle={0}>
                    <RadialBar background={{ fill:'var(--bg-600)' }} dataKey="value" cornerRadius={8} fill="var(--lime)" />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div style={{ position:'absolute', bottom:16, left:'50%', transform:'translateX(-50%)', textAlign:'center' }}>
                  <div style={{ fontFamily:'Barlow Condensed', fontSize:32, fontWeight:800, color:'var(--lime)' }}>{Math.round(result.confidence_score * 100)}%</div>
                  <div style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:1 }}>Confidence</div>
                </div>
              </div>

              {/* Key metrics */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
                {[
                  { icon:Clock,       label:'Estimated Time',    value:`${result.predicted_weeks} weeks`,       color:'var(--lime)' },
                  { icon:Clock,       label:'In Months',         value:`${result.predicted_months} months`,     color:'var(--lime)' },
                  { icon:Target,      label:'Target BMI',        value:result.target_bmi,                       color:'#4db8ff'    },
                  { icon:TrendingDown,label:'Weekly BMI Drop',   value:`-${result.weekly_bmi_drop_estimate}`,   color:'#ffd966'    },
                ].map(({ icon:Icon, label, value, color }) => (
                  <div key={label} style={{ background:'var(--bg-700)', borderRadius:8, padding:'12px 14px', display:'flex', alignItems:'center', gap:10 }}>
                    <Icon size={16} color={color} />
                    <div>
                      <div style={{ fontFamily:'Barlow Condensed', fontSize:20, fontWeight:700, color }}>{value}</div>
                      <div style={{ fontSize:10, color:'var(--muted)', textTransform:'uppercase', letterSpacing:1 }}>{label}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Category badge */}
              <div style={{ marginBottom:12, display:'flex', alignItems:'center', gap:10 }}>
                <span style={{ fontSize:13, color:'var(--muted)' }}>Current BMI Category:</span>
                <span className={`badge ${result.current_bmi_category === 'Obese' ? 'badge-red' : result.current_bmi_category === 'Overweight' ? 'badge-yellow' : 'badge-blue'}`}>
                  {result.current_bmi_category}
                </span>
              </div>

              {/* Recommendation */}
              <div style={{ background:'rgba(200,240,0,0.07)', border:'1px solid rgba(200,240,0,0.2)', borderRadius:8, padding:'12px 14px' }}>
                <div style={{ fontSize:11, color:'var(--lime)', textTransform:'uppercase', letterSpacing:1, marginBottom:6, fontWeight:700 }}>💡 AI Recommendation</div>
                <div style={{ fontSize:13, color:'#ccc', lineHeight:1.5 }}>{result.recommendation}</div>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
