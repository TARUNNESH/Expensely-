import React, { useState } from 'react';
import { Camera, Upload, RefreshCw, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Tesseract from 'tesseract.js';
import { useExpense } from '../context/ExpenseContext';
import { useSettings } from '../context/SettingsContext';
import { analyzeReceiptText } from '../services/aiService';
import toast from 'react-hot-toast';

const Scanner = () => {
  const [image, setImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rawText, setRawText] = useState('');
  const [aiResult, setAiResult] = useState(null);
  
  const { addExpense } = useExpense();
  const { formatCurrency } = useSettings();

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(URL.createObjectURL(file));
      setRawText('');
      setAiResult(null);
    }
  };

  const processReceipt = async () => {
    if (!image) return;
    setIsProcessing(true);
    try {
      const result = await Tesseract.recognize(image, 'eng');
      setRawText(result.data.text);
    } catch (error) {
      console.error(error);
      setRawText('Failed to extract text. Please try again with a clearer image.');
    }
    setIsProcessing(false);
  };

  const handleAnalyzeWithAI = async () => {
    if (!rawText) return;
    setIsAnalyzing(true);
    try {
      const parsedData = await analyzeReceiptText(rawText);
      setAiResult(parsedData);
      toast.success('Analysis complete!');
    } catch (error) {
      console.error("AI Analysis failed:", error);
      toast.error('Failed to analyze receipt. Please make sure your Gemini API key is configured.');
    }
    setIsAnalyzing(false);
  };

  const handleSaveExpense = () => {
    if (aiResult) {
      addExpense({
        merchant: aiResult.merchant || 'Unknown Merchant',
        category: aiResult.category || 'Other',
        amount: Number(aiResult.total) || 0,
        date: aiResult.date || new Date().toISOString().split('T')[0]
      });
      toast.success('Expense saved successfully!');
      
      // Reset form for next receipt
      setImage(null);
      setRawText('');
      setAiResult(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-8">
      <h2 className="text-gradient" style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Smart Scanner</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Upload Section */}
        <div className="glass-panel p-6 flex flex-col items-center justify-center min-h-[400px]">
          {!image ? (
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-accent-primary/10 rounded-full flex items-center justify-center mb-6" style={{ color: 'var(--accent-primary)' }}>
                <Camera size={40} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Scan a Receipt</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '300px' }}>Upload an image of your receipt and let AI extract the data automatically.</p>
              
              <label className="btn btn-primary cursor-pointer w-full justify-center">
                <Upload size={18} />
                Choose Image
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center">
              <div style={{ position: 'relative', width: '100%', height: '300px', backgroundColor: 'var(--bg-primary)', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid var(--border-subtle)', marginBottom: '1.5rem' }}>
                <img src={image} alt="Receipt Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div className="flex gap-4 w-full">
                <label className="btn btn-glass flex-1 cursor-pointer justify-center">
                  <RefreshCw size={18} />
                  Retake
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
                <button 
                  className="btn btn-primary flex-1 justify-center"
                  onClick={processReceipt}
                  disabled={isProcessing}
                >
                  {isProcessing ? <RefreshCw size={18} className="animate-spin" /> : <FileText size={18} />}
                  {isProcessing ? 'Reading...' : 'Extract Text'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="glass-panel p-6 flex flex-col h-full min-h-[400px]">
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--accent-secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={20} style={{ color: 'var(--accent-primary)' }} /> 
            Extraction Results
          </h3>
          
          <div style={{ flex: 1, backgroundColor: 'var(--bg-primary)', borderRadius: '0.5rem', border: '1px solid var(--border-subtle)', padding: '1rem', fontFamily: 'monospace', fontSize: '0.875rem', color: 'var(--text-secondary)', overflowY: 'auto', whiteSpace: 'pre-wrap', position: 'relative' }}>
            {isProcessing ? (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                <RefreshCw size={32} className="animate-spin" style={{ marginBottom: '1rem' }} />
                <p style={{ fontFamily: 'sans-serif', fontWeight: 500, color: 'var(--text-primary)' }}>Running Tesseract OCR...</p>
              </div>
            ) : rawText ? (
              rawText
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '5rem', fontFamily: 'sans-serif', fontStyle: 'italic' }}>Extracted text will appear here...</p>
            )}
          </div>

          <AnimatePresence>
            {rawText && !aiResult && (
              <motion.button 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="btn w-full mt-4 justify-center shadow-lg"
                style={{ background: 'linear-gradient(to right, var(--accent-secondary), var(--accent-primary))', color: 'white', border: 'none', padding: '0.75rem' }}
                onClick={handleAnalyzeWithAI}
                disabled={isAnalyzing}
              >
                {isAnalyzing ? <RefreshCw size={18} className="animate-spin" /> : <Sparkles size={18} />}
                {isAnalyzing ? 'Analyzing with AI...' : 'Analyze with AI'}
              </motion.button>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {aiResult && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ marginTop: '1.5rem', backgroundColor: 'var(--bg-surface)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(16, 185, 129, 0.3)', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.1)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--success)', fontWeight: 'bold' }}>
                  <CheckCircle2 size={20} />
                  <h4>AI Analysis Complete</h4>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Merchant</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{aiResult.merchant}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Category</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--text-primary)', backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '0.125rem 0.5rem', borderRadius: '0.25rem' }}>{aiResult.category}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--success)', fontSize: '1.125rem' }}>{formatCurrency(Number(aiResult.total))}</span>
                  </div>
                </div>
                
                <button 
                  className="btn btn-primary w-full mt-4 justify-center"
                  onClick={handleSaveExpense}
                >
                  Save Expense
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default Scanner;
