"use client";
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

export default function ExamPage({ params }) {
  const unwrappedParams = use(params);
  const examId = unwrappedParams.id;
  const router = useRouter();
  
  const [exam, setExam] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return router.push('/');

    const startExam = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };
        
        // Fetch Exam
        const examRes = await fetch(`http://localhost:5000/api/exams/${examId}`, { headers });
        if (!examRes.ok) throw new Error('Failed to load exam');
        const examData = await examRes.json();
        setExam(examData);
        setTimeLeft(examData.duration_minutes * 60); // in seconds

        // Start Attempt
        const attemptRes = await fetch(`http://localhost:5000/api/exams/${examId}/start`, { 
          method: 'POST', headers 
        });
        if (!attemptRes.ok) {
           const err = await attemptRes.json();
           if(err.error === 'You have already completed this exam') {
              alert(err.error);
              router.push('/dashboard');
              return;
           }
           throw new Error('Failed to start attempt');
        }
        const attemptData = await attemptRes.json();
        setAttemptId(attemptData.attemptId);

      } catch (err) {
        console.error(err);
        alert(err.message);
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    startExam();
  }, [examId, router]);

  // Timer Effect
  useEffect(() => {
    if (!timeLeft || loading) return;
    const timerId = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerId);
          handleSubmit(); // auto submit
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerId);
  }, [timeLeft, loading]);

  const handleOptionChange = async (questionId, option) => {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
    const token = localStorage.getItem('token');
    
    // Save answer to backend
    await fetch(`http://localhost:5000/api/exams/attempt/${attemptId}/answer`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ questionId, selectedOption: option })
    });
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:5000/api/exams/attempt/${attemptId}/submit`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        alert(`Exam submitted successfully! Score: ${data.score}`);
        router.push('/dashboard');
      }
    } catch (err) {
      console.error('Error submitting exam', err);
    }
  };

  if (loading) return <div className={styles.loading}>Preparing your exam...</div>;

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.examContainer}>
      <header className={styles.header}>
        <div>
          <h1>{exam.title}</h1>
          <p>{exam.description}</p>
        </div>
        <div className={styles.timerBox}>
          <span className={styles.timerLabel}>Time Remaining</span>
          <span className={`${styles.timerValue} ${timeLeft < 60 ? styles.timerDanger : ''}`}>
            {formatTime(timeLeft)}
          </span>
        </div>
      </header>

      <div className={styles.questionList}>
        {exam.questions.map((q, idx) => (
          <div key={q.id} className={styles.questionCard}>
            <h3 className={styles.questionText}>
              <span>{idx + 1}.</span> {q.question_text}
            </h3>
            <div className={styles.optionsList}>
              {['A', 'B', 'C', 'D'].map(opt => (
                <label key={opt} className={`${styles.optionLabel} ${answers[q.id] === opt ? styles.selected : ''}`}>
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    value={opt}
                    checked={answers[q.id] === opt}
                    onChange={() => handleOptionChange(q.id, opt)}
                    className={styles.radioInput}
                  />
                  <span className={styles.optionLetter}>{opt}</span>
                  <span className={styles.optionText}>{q[`option_${opt.toLowerCase()}`]}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <button className={styles.submitBtn} onClick={handleSubmit}>Submit Exam</button>
      </div>
    </div>
  );
}
