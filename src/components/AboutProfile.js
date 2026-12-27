'use client';

import { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'shopmate_about_resume_v1';
const MAX_SIZE = 5 * 1024 * 1024;

export default function AboutProfile() {
  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState('');
  const [ready, setReady] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setResume(JSON.parse(saved));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const allowed = /\.(pdf|doc|docx)$/i.test(file.name);
    if (!allowed) {
      setMessage('Please choose a PDF, DOC, or DOCX file.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setMessage('Please choose a file smaller than 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const item = { name: file.name, size: file.size, data: reader.result };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(item));
        setResume(item);
        setMessage('Your resume is saved in this browser.');
      } catch {
        setMessage('This file could not be saved. Try a smaller file.');
      }
    };
    reader.onerror = () => setMessage('This file could not be read. Please try again.');
    reader.readAsDataURL(file);
  }

  function removeResume() {
    localStorage.removeItem(STORAGE_KEY);
    setResume(null);
    setMessage('Resume removed.');
  }

  const sizeLabel = resume ? `${Math.max(1, Math.round(resume.size / 1024))} KB` : '';
  const isPdf = resume?.name?.toLowerCase().endsWith('.pdf');

  return (
    <section className="section about-section" id="about">
      <div className="container">
        <div className="about-card">
          <div className="about-copy">
            <div className="about-kicker"><span className="about-kicker-dot" /> ABOUT MY PROFILE</div>
            <h2>A little about<br /><em>my journey.</em></h2>
            <p className="about-description">My experience, skills, and story — all in one place. Take a look at my resume below.</p>
            <div className="about-note"><span aria-hidden="true">✦</span><span>Thoughtfully put together, just for you.</span></div>
            <button className="btn btn-primary about-upload" type="button" onClick={() => inputRef.current?.click()} disabled={!ready}>
              {resume ? 'Update my resume' : '＋ Add my resume'}
            </button>
            <span className="about-format">PDF, DOC or DOCX <span>·</span> up to 5 MB</span>
          </div>
          <div className={`resume-preview${resume ? ' has-resume' : ''}`}>
            <div className="preview-topline"><span>THE HIGHLIGHTS</span><span className="preview-sparkle" aria-hidden="true">✳</span></div>
            {resume && isPdf ? (
              <div className="pdf-frame"><iframe src={`${resume.data}#toolbar=0&navpanes=0`} title={`Preview of ${resume.name}`} /></div>
            ) : (
              <div className="paper-stack" aria-label={resume ? 'Resume document preview' : 'Resume preview illustration'}>
                <div className="paper-back" />
                <div className="paper-sheet">
                  <div className="paper-heading"><span className="paper-avatar">{resume ? 'CV' : 'ME'}</span><div><i /><i /></div></div>
                  <div className="paper-rule" />
                  <div className="paper-label">{resume ? 'YOUR RESUME' : 'EXPERIENCE'}</div>
                  <div className="paper-lines"><i /><i /><i /></div>
                  <div className="paper-label">SKILLS &amp; EXPERTISE</div>
                  <div className="paper-tags"><i /><i /><i /></div>
                  <div className="paper-label">EDUCATION</div>
                  <div className="paper-lines short"><i /><i /></div>
                </div>
              </div>
            )}
            {resume ? (
              <div className="preview-file-row">
                <div className="preview-file-icon">{isPdf ? 'PDF' : 'DOC'}</div>
                <div className="preview-file-name"><strong title={resume.name}>{resume.name}</strong><span>{sizeLabel} · Ready to view</span></div>
                <a className="preview-download" href={resume.data} download={resume.name} aria-label="Download resume" title="Download resume">↓</a>
              </div>
            ) : (
              <div className="preview-empty"><span className="preview-empty-icon">↗</span><strong>Your story goes here.</strong><span>Upload a resume to make it yours.</span></div>
            )}
            {resume && (
              <div className="resume-actions">
                <a className="btn btn-primary btn-sm" href={resume.data} target={isPdf ? '_blank' : undefined} rel={isPdf ? 'noreferrer' : undefined} download={isPdf ? undefined : resume.name}>View resume <span aria-hidden="true">↗</span></a>
                <button className="resume-remove" type="button" onClick={removeResume}>Remove file</button>
              </div>
            )}
            <input ref={inputRef} className="resume-input" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleFile} aria-label="Choose your CV or resume" />
            <p className="resume-message" aria-live="polite">{message || (resume ? 'Saved securely in this browser.' : 'Your document stays private on this device.')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
