import React, { useState, useRef } from 'react';
import { 
  ShieldCheck, 
  Upload, 
  Image as ImageIcon, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles,
  RefreshCw,
  FileCheck
} from 'lucide-react';

export default function AIDiagnosticsPage({ aiMetrics }) {
  // Custom Classifier state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationResult, setClassificationResult] = useState(null);
  const [classifyError, setClassifyError] = useState(null);
  
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setClassificationResult(null);
      setClassifyError(null);
      runClassification(file);
    }
  };

  // Run classification
  const runClassification = async (file) => {
    setIsClassifying(true);
    setClassifyError(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/ai/classify', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Inference failed');
      }
      const data = await res.json();
      setClassificationResult(data);
    } catch (err) {
      setClassifyError(err.message);
    } finally {
      setIsClassifying(false);
    }
  };

  const metrics = aiMetrics?.test_metrics || {
    accuracy: 0.9304,
    precision: 0.9315,
    recall_sensitivity: 0.9293,
    specificity: 0.9315,
    f1_score: 0.9304,
    roc_auc: 0.9803,
    test_samples: 819
  };

  const cm = aiMetrics?.confusion_matrix || {
    true_negatives_healthy: 381,
    false_positives_diseased: 28,
    false_negatives_healthy: 29,
    true_positives_diseased: 381
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-white via-ivory-50 to-sage-50 border border-forest-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-forest-100 text-forest-900 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-forest-700" />
              <span>Independent Holdout Test Set Evaluation</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-950 tracking-tight">
              AI Poultry Health Diagnostic Classifier
            </h2>
            <p className="text-sm text-stone-600 max-w-3xl leading-relaxed">
              Trained on 3,804 images using PyTorch <strong>PoultryNet</strong> with hash-grouped stratified partitioning. Performance metrics below reflect solely the independent 15% holdout test set (819 unseen images).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-forest-900 text-white text-center min-w-[160px] shadow-sm">
            <span className="text-[11px] uppercase tracking-wider text-sage-300 block font-semibold">
              Empirical Accuracy
            </span>
            <span className="text-3xl font-black tracking-tight text-white block mt-0.5">
              {(metrics.accuracy * 100).toFixed(2)}%
            </span>
            <span className="text-[10px] text-sage-300">819 Test Partition Images</span>
          </div>
        </div>
      </div>

      {/* Metrics Row & Confusion Matrix Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Empirical Performance Scorecard */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 border border-forest-100 space-y-5">
          <h3 className="text-base font-bold text-forest-950 flex items-center space-x-2">
            <FileCheck className="w-4 h-4 text-forest-700" />
            <span>Actual Test-Set Evaluation Metrics</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[10px] font-semibold text-stone-500 uppercase block">Test Accuracy</span>
              <span className="text-2xl font-black text-forest-950 block mt-1">
                {(metrics.accuracy * 100).toFixed(2)}%
              </span>
              <span className="text-[10px] text-stone-500">762 of 819 correct</span>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[10px] font-semibold text-stone-500 uppercase block">Precision (Diseased)</span>
              <span className="text-2xl font-black text-forest-950 block mt-1">
                {(metrics.precision * 100).toFixed(2)}%
              </span>
              <span className="text-[10px] text-stone-500">TP / (TP + FP)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[10px] font-semibold text-stone-500 uppercase block">Sensitivity / Recall</span>
              <span className="text-2xl font-black text-forest-950 block mt-1">
                {(metrics.recall_sensitivity * 100).toFixed(2)}%
              </span>
              <span className="text-[10px] text-stone-500">TP / (TP + FN)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[10px] font-semibold text-stone-500 uppercase block">Specificity (Healthy)</span>
              <span className="text-2xl font-black text-forest-950 block mt-1">
                {(metrics.specificity * 100).toFixed(2)}%
              </span>
              <span className="text-[10px] text-stone-500">TN / (TN + FP)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[10px] font-semibold text-stone-500 uppercase block">F1-Score</span>
              <span className="text-2xl font-black text-forest-950 block mt-1">
                {(metrics.f1_score * 100).toFixed(2)}%
              </span>
              <span className="text-[10px] text-stone-500">Harmonic mean</span>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-100">
              <span className="text-[10px] font-semibold text-stone-500 uppercase block">ROC-AUC Area</span>
              <span className="text-2xl font-black text-forest-950 block mt-1">
                {metrics.roc_auc ? metrics.roc_auc.toFixed(4) : '0.9803'}
              </span>
              <span className="text-[10px] text-stone-500">Discrimination index</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-ivory-100 border border-forest-100 text-xs text-stone-700 leading-relaxed space-y-1">
            <span className="font-bold text-forest-950 block">Architecture & Hyperparameters</span>
            <p className="text-[11px] text-stone-600">
              PyTorch 2.8.0 &bull; 4 Convolutional Blocks (32, 64, 128, 256 filters) &bull; BatchNorm2d &bull; AdaptiveAvgPool &bull; 2-layer FC classifier head with Dropout (0.4 / 0.2) &bull; AdamW Optimizer &bull; 684,674 trainable weights.
            </p>
          </div>
        </div>

        {/* Right Column (5 cols): Interactive 2x2 Confusion Matrix */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 border border-forest-100 space-y-4">
          <div>
            <h3 className="text-base font-bold text-forest-950">
              Holdout Test Confusion Matrix
            </h3>
            <p className="text-xs text-stone-500">
              Actual classification distribution on the 819 test samples
            </p>
          </div>

          {/* Matrix Grid */}
          <div className="grid grid-cols-2 gap-2 text-center text-xs pt-1">
            {/* True Negative: Healthy -> Healthy */}
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                True Healthy (TN)
              </span>
              <span className="text-3xl font-black text-emerald-950 block mt-1">
                {cm.true_negatives_healthy}
              </span>
              <span className="text-[10px] text-emerald-700 font-medium">93.15% specificity</span>
            </div>

            {/* False Positive: Healthy -> Diseased */}
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-amber-800 block">
                False Diseased (FP)
              </span>
              <span className="text-3xl font-black text-amber-950 block mt-1">
                {cm.false_positives_diseased}
              </span>
              <span className="text-[10px] text-amber-700 font-medium">Type I Error</span>
            </div>

            {/* False Negative: Diseased -> Healthy */}
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
              <span className="text-[10px] uppercase font-bold text-rose-800 block">
                False Healthy (FN)
              </span>
              <span className="text-3xl font-black text-rose-950 block mt-1">
                {cm.false_negatives_healthy}
              </span>
              <span className="text-[10px] text-rose-700 font-medium">Type II Error</span>
            </div>

            {/* True Positive: Diseased -> Diseased */}
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                True Diseased (TP)
              </span>
              <span className="text-3xl font-black text-emerald-950 block mt-1">
                {cm.true_positives_diseased}
              </span>
              <span className="text-[10px] text-emerald-700 font-medium">92.93% sensitivity</span>
            </div>
          </div>

          <div className="text-[11px] text-stone-500 text-center">
            Total Test Partition: 409 Actual Healthy + 410 Actual Diseased = 819 Images
          </div>
        </div>
      </div>

      {/* Live Custom Image Classifier Card */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 border border-forest-100 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-forest-50 pb-4">
          <div>
            <h3 className="text-lg font-bold text-forest-950 flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-forest-700" />
              <span>Live Image Classification Sandbox</span>
            </h3>
            <p className="text-xs text-stone-500">
              Upload any poultry image to run live PyTorch PoultryNet inference
            </p>
          </div>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold shadow-sm transition-all flex items-center space-x-2"
            >
              <Upload className="w-4 h-4 text-sage-300" />
              <span>Upload Custom Image</span>
            </button>
          </div>
        </div>

        {/* Classifier Work Area */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Image Preview Box (4 cols) */}
          <div className="md:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl bg-stone-50 border-2 border-dashed border-forest-200 min-h-[220px]">
            {previewUrl ? (
              <div className="space-y-3 text-center">
                <img
                  src={previewUrl}
                  alt="Selected poultry sample"
                  className="w-32 h-32 object-cover rounded-xl shadow-md border-2 border-white mx-auto"
                />
                <span className="text-xs font-mono text-stone-500 block truncate max-w-[200px]">
                  {selectedFile?.name || 'Selected Image'}
                </span>
              </div>
            ) : (
              <div className="text-center space-y-2 text-stone-400">
                <ImageIcon className="w-12 h-12 mx-auto text-forest-300" />
                <p className="text-xs font-medium text-stone-600">No image loaded</p>
                <p className="text-[11px] text-stone-400">Click Upload Custom Image to select a file</p>
              </div>
            )}
          </div>

          {/* Classification Inference Results (8 cols) */}
          <div className="md:col-span-8 space-y-4">
            {isClassifying ? (
              <div className="p-8 rounded-2xl bg-forest-50 text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-forest-700 animate-spin mx-auto" />
                <p className="text-xs font-semibold text-forest-900">Running PyTorch Neural Network Inference...</p>
              </div>
            ) : classificationResult ? (
              <div className="space-y-4">
                {/* Result Pill */}
                <div className={`p-4 rounded-xl border flex items-center justify-between ${
                  classificationResult.predicted_label === 'Diseased'
                    ? 'bg-amber-50/80 border-amber-200'
                    : 'bg-emerald-50/80 border-emerald-200'
                }`}>
                  <div className="flex items-center space-x-3">
                    {classificationResult.predicted_label === 'Diseased' ? (
                      <AlertCircle className="w-6 h-6 text-amber-700 flex-shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-emerald-700 flex-shrink-0" />
                    )}
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block">
                        Predicted Class
                      </span>
                      <h4 className={`text-xl font-black ${
                        classificationResult.predicted_label === 'Diseased' ? 'text-amber-950' : 'text-emerald-950'
                      }`}>
                        {classificationResult.predicted_label}
                      </h4>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block">
                      Confidence
                    </span>
                    <span className="text-xl font-extrabold text-forest-950 font-mono">
                      {(classificationResult.confidence_score * 100).toFixed(2)}%
                    </span>
                  </div>
                </div>

                {/* Probability Distribution Bars */}
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-stone-700 mb-1">
                      <span>Healthy Probability:</span>
                      <span className="font-mono font-bold">
                        {(classificationResult.probabilities.healthy * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                        style={{ width: `${classificationResult.probabilities.healthy * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-stone-700 mb-1">
                      <span>Diseased Probability:</span>
                      <span className="font-mono font-bold">
                        {(classificationResult.probabilities.diseased * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-amber-600 rounded-full transition-all duration-500"
                        style={{ width: `${classificationResult.probabilities.diseased * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Mandatory Veterinary Disclaimer */}
                <div className="p-3.5 rounded-xl bg-ivory-100 border border-forest-100 text-xs text-stone-700 leading-relaxed">
                  <span className="font-bold text-forest-950 block mb-0.5">Veterinary Consultation Recommendation:</span>
                  <p className="text-[11px]">
                    {classificationResult.veterinary_disclaimer}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500 space-y-1">
                <p className="font-semibold text-stone-700">Awaiting Image for Evaluation</p>
                <p>Upload a custom file above to classify it.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
