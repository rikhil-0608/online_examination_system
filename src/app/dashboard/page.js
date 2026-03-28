"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

export default function Dashboard() {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }
    setUser(JSON.parse(localStorage.getItem('user')));

    const fetchData = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };
        
        const examsRes = await fetch('http://localhost:5000/api/exams', { headers });
        const resultsRes = await fetch('http://localhost:5000/api/exams/user/results', { headers });
        
        if (examsRes.ok && resultsRes.ok) {
          setExams(await examsRes.json());
          setResults(await resultsRes.json());
        } else {
          // Token might be expired
          localStorage.clear();
          router.push('/');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  if (loading) return <div className={styles.loading}>Loading Dashboard...</div>;

  return (
    <div className={styles.dashboardContainer}>
      <header className={styles.header}>
        <div>
          <h1 className="gradient-text">Student Dashboard</h1>
          <p>Welcome back, {user?.full_name}</p>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </header>

      <div className={styles.grid}>
        <section className={styles.section}>
          <h2>Available Exams</h2>
          <div className={styles.cardList}>
            {exams.length === 0 ? <p className={styles.empty}>No exams available right now.</p> : null}
            {exams.map(exam => (
              <div key={exam.id} className={styles.card}>
                <div className={styles.cardInfo}>
                  <h3>{exam.title}</h3>
                  <p>{exam.description}</p>
                  <span className={styles.badge}>{exam.duration_minutes} mins</span>
                </div>
                <Link href={`/exam/${exam.id}`} className={styles.startBtn}>Take Exam</Link>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2>Your Results & past attempts</h2>
          <div className={styles.cardList}>
            {results.length === 0 ? <p className={styles.empty}>You have not taken any exams yet.</p> : null}
            {results.map(res => (
              <div key={res.id} className={styles.card}>
                <div className={styles.cardInfo}>
                  <h3>{res.title}</h3>
                  <p>Taken: {new Date(res.start_time).toLocaleString()}</p>
                  <div className={styles.resultStats}>
                    <span className={styles.scoreBadge}>Score: {res.score}</span>
                    <span className={res.status === 'completed' ? styles.statusCompleted : styles.statusInProgress}>
                      {res.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
