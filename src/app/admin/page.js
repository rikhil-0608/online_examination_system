"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

export default function AdminDashboard() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!token || !user || user.role !== 'admin') {
      router.push('/');
      return;
    }

    const fetchResults = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/admin/results', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          setResults(data);
        } else {
          throw new Error('Failed to fetch results');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [router]);

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  if (loading) return <div className={styles.loading}>Loading Admin Dashboard...</div>;

  return (
    <div className={styles.adminContainer}>
      <header className={styles.header}>
        <div>
          <h1 className="gradient-text">Admin Dashboard</h1>
          <p>Comprehensive Student Results View</p>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </header>

      <section className={styles.tableSection}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Exam</th>
                <th>Status</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Date Taken</th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr>
                  <td colSpan="7" className={styles.emptyTable}>No student attempts found yet.</td>
                </tr>
              ) : null}
              {results.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.student_name}</td>
                  <td>{row.student_email}</td>
                  <td>{row.exam_title}</td>
                  <td>
                    <span className={row.attempt_status === 'completed' ? styles.statusCompleted : styles.statusInProgress}>
                      {row.attempt_status.replace('_', ' ')}
                    </span>
                  </td>
                  <td><strong>{row.student_score}</strong> / {row.total_questions}</td>
                  <td>
                    <span className={`${styles.percentageBadge} ${row.percentage_score >= 50 ? styles.pass : styles.fail}`}>
                      {row.percentage_score != null ? `${row.percentage_score}%` : 'N/A'}
                    </span>
                  </td>
                  <td className={styles.dateCell}>{new Date(row.start_time).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
