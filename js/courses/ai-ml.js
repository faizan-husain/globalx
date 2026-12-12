window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["ai-ml"] = {
  "id": "ai-ml",
  "title": "Artificial Intelligence & Machine Learning",
  "icon": "fa-brain",
  "description": "End-to-end AI & ML mastery: linear algebra, calculus, classical algorithms, deep learning, CNNs, transformers, fine-tuning, and production MLOps.",
  "modules": [
    {
      "id": "ai-01",
      "unit": "Math & Data",
      "title": "Vectors, Matrices & Eigenvalues",
      "duration": "14 min",
      "intro": "Linear algebra is the native data structure of machine learning: datasets are matrices, model weights are tensors, and forward passes are matrix multiplications.",
      "sections": [
        {
          "heading": "Matrix Geometry & Spectral Decomposition",
          "body": "Multiplying a matrix by a vector rotates and scales space. Eigenvectors point along directions that only scale by their eigenvalue lambda without changing direction, forming the mathematical basis of PCA, covariance analysis, and Hessian curvature checks during training.",
          "points": [
            {
              "label": "Dot Product",
              "desc": "Measures directional alignment (cosine similarity) and powers attention logits."
            },
            {
              "label": "Matrix Multiplication",
              "desc": "Batched linear projections (B, D_in) @ (D_in, D_out) map features across layers."
            },
            {
              "label": "SVD",
              "desc": "Factorizes any matrix U Sigma V^T for dimensionality reduction and LoRA low-rank updates."
            }
          ],
          "codeTitle": "linalg_ops.py",
          "codeLang": "python",
          "code": "import numpy as np\n\nA = np.array([[4.0, 2.0], [1.0, 3.0]])\neigvals, eigvecs = np.linalg.eig(A)\ncosine = np.dot(A[0], A[1]) / (np.linalg.norm(A[0]) * np.linalg.norm(A[1]))\nprint(\"Eigenvalues:\", eigvals, \"Cosine similarity:\", round(cosine, 4))",
          "note": "Always normalize feature columns before computing cosine similarity or SVD; unscaled features with larger units will dominate principal directions."
        }
      ],
      "quiz": {
        "question": "What does an eigenvector of matrix A represent geometrically?",
        "options": [
          "A zero vector",
          "A direction that only scales by lambda under A",
          "A vector perpendicular to all rows"
        ],
        "answer": 1,
        "explanation": "By definition Av = lambda*v, meaning the transformation only stretches or flips the vector along its own span."
      }
    },
    {
      "id": "ai-02",
      "unit": "Math & Data",
      "title": "Multivariable Calculus & Gradients",
      "duration": "14 min",
      "intro": "Training any differentiable model relies on computing gradients via partial derivatives and applying the chain rule through composed operations.",
      "sections": [
        {
          "heading": "Gradients, Jacobians & The Chain Rule",
          "body": "The gradient points in the direction of steepest ascent of a scalar loss function; gradient descent steps in the opposite direction. When functions compose y = f(g(x)), derivatives multiply backward along the computation graph so weights deep inside the network receive exact error signals.",
          "points": [
            {
              "label": "Partial Derivative",
              "desc": "Rate of change of loss with respect to one weight while holding others fixed."
            },
            {
              "label": "Jacobian Matrix",
              "desc": "Matrix of all first-order partial derivatives for vector-valued layers."
            },
            {
              "label": "Hessian",
              "desc": "Second-order curvature matrix indicating sharp versus flat loss minima."
            }
          ],
          "codeTitle": "finite_diff_check.py",
          "codeLang": "python",
          "code": "def numerical_grad(fn, x, eps=1e-6):\n    return (fn(x + eps) - fn(x - eps)) / (2 * eps)\n\nloss = lambda w: (w * 3.0 - 12.0) ** 2\nprint(\"Approx grad at w=2:\", round(numerical_grad(loss, 2.0), 4))  # -36.0",
          "note": "Gradient checking with central finite differences is the gold standard for unit-testing custom autograd kernels.",
          "diagram": {
            "title": "Autograd Forward Value vs Backward Gradient Flow",
            "kind": "Computation Graph",
            "type": "flow",
            "steps": [
              {
                "label": "Input (x, W)",
                "sub": "Forward activations"
              },
              {
                "label": "Linear Z = Wx + b",
                "sub": "Cache inputs for dW"
              },
              {
                "label": "Loss L(ŷ, y)",
                "sub": "Scalar error objective",
                "highlight": true
              },
              {
                "label": "dL/dW = δ · x^T",
                "sub": "Chain rule backward step"
              }
            ],
            "loopBack": "optimizer.step() updates W ← W − η·∇L"
          }
        }
      ],
      "quiz": {
        "question": "Why does gradient descent subtract the gradient multiplied by the learning rate?",
        "options": [
          "To maximize variance",
          "Because the gradient points uphill, so subtracting moves downhill toward lower loss",
          "To normalize inputs"
        ],
        "answer": 1,
        "explanation": "The negative gradient points in the local direction of steepest decrease of the loss surface."
      }
    },
    {
      "id": "ai-03",
      "unit": "Math & Data",
      "title": "Probability, Bayes Theorem & Entropy",
      "duration": "15 min",
      "intro": "Machine learning models output probability distributions over uncertain outcomes; information theory quantifies how accurate and confident those predictions are.",
      "sections": [
        {
          "heading": "Bayes Rule, MLE & Cross-Entropy",
          "body": "Maximum Likelihood Estimation (MLE) finds parameters that make observed training labels most probable. Minimizing cross-entropy loss H(p, q) equals minimizing KL divergence from the true label distribution plus a constant, punishing confident wrong predictions logarithmically.",
          "points": [
            {
              "label": "Bayes Theorem",
              "desc": "Updates prior beliefs P(H) with likelihood P(D|H) to produce posterior P(H|D)."
            },
            {
              "label": "Entropy H(p)",
              "desc": "Expected surprise or uncertainty of a distribution in nats or bits."
            },
            {
              "label": "KL Divergence",
              "desc": "Asymmetric measure of extra bits needed when using distribution q instead of p."
            }
          ],
          "codeTitle": "cross_entropy.py",
          "codeLang": "python",
          "code": "import math\n\ndef binary_cross_entropy(y_true: int, y_prob: float, eps: float = 1e-12) -> float:\n    p = min(max(y_prob, eps), 1.0 - eps)\n    return -(y_true * math.log(p) + (1 - y_true) * math.log(1 - p))",
          "note": "Never pass exact 0.0 or 1.0 into log() inside cross-entropy; clamp probabilities or fold log-softmax directly into logits for numerical stability."
        }
      ],
      "quiz": {
        "question": "What happens to cross-entropy loss when a model assigns 0.001 probability to the true class?",
        "options": [
          "Loss stays near zero",
          "Loss becomes very large because -log(0.001) spikes",
          "Weights reset to 1"
        ],
        "answer": 1,
        "explanation": "Cross-entropy heavily penalizes confident errors, producing strong gradients to correct miscalibrated predictions."
      }
    },
    {
      "id": "ai-04",
      "unit": "Math & Data",
      "title": "NumPy Vectorization & Broadcasting",
      "duration": "13 min",
      "intro": "Python loops are orders of magnitude too slow for numerical arrays; vectorization dispatches contiguous memory buffers directly to C/BLAS SIMD kernels.",
      "sections": [
        {
          "heading": "Strides, Broadcasting & Memory Layout",
          "body": "Broadcasting virtually stretches dimensions of size 1 to match larger shapes without allocating copies in memory. Understanding shape alignment from the trailing dimension backward prevents silent bugs where an unintentional outer product blows up RAM.",
          "points": [
            {
              "label": "Trailing Alignment",
              "desc": "(N, D) - (D,) aligns on D and broadcasts across N rows."
            },
            {
              "label": "keepdims=True",
              "desc": "Preserves rank during sum/mean reductions so normalization broadcasts cleanly."
            },
            {
              "label": "Einsum",
              "desc": "Explicit index contractions like np.einsum('bik,bjk->bij', Q, K) prevent transpose errors."
            }
          ],
          "codeTitle": "vectorize_l2.py",
          "codeLang": "python",
          "code": "import numpy as np\n\nX = np.random.randn(100, 64)\ncentroids = np.random.randn(5, 64)\n# Pairwise squared distances via broadcasting: (100, 1, 64) - (1, 5, 64)\ndists = np.sum((X[:, None, :] - centroids[None, :, :]) ** 2, axis=-1)",
          "note": "Avoid (N, M, D) broadcasting when N and M are huge; rewrite ||a-b||^2 = ||a||^2 + ||b||^2 - 2 a.b using fast BLAS matmul."
        }
      ],
      "quiz": {
        "question": "Why does keepdims=True matter when subtracting row means from a 2D matrix?",
        "options": [
          "It sorts values",
          "It keeps shape (N, 1) instead of collapsing to (N,), ensuring row-wise broadcasting works",
          "It converts floats to ints"
        ],
        "answer": 1,
        "explanation": "Subtracting an (N,) vector from an (N, N) square matrix broadcasts along columns instead of rows, creating a subtle silent bug."
      }
    },
    {
      "id": "ai-05",
      "unit": "Math & Data",
      "title": "Exploratory Data Analysis & Feature Scaling",
      "duration": "14 min",
      "intro": "Model quality is capped by data cleanliness; exploratory analysis catches missingness mechanisms, label imbalances, outliers, and unit mismatches before training.",
      "sections": [
        {
          "heading": "Data Leakage, Imputation & Scaling",
          "body": "Computing global mean, standard deviation, or target encodings on the entire dataset before train/validation splitting leaks test distribution statistics into training. Every preprocessing transformer must be fit exclusively on training folds.",
          "points": [
            {
              "label": "StandardScaler",
              "desc": "Centers at zero mean and unit variance; essential for SVM, kNN, and linear models."
            },
            {
              "label": "RobustScaler",
              "desc": "Uses median and IQR so extreme outliers do not compress normal feature spread."
            },
            {
              "label": "Missing Indicators",
              "desc": "Adding an explicit is_missing boolean preserves signal when missingness itself is informative."
            }
          ],
          "codeTitle": "leakage_free_pipeline.py",
          "codeLang": "python",
          "code": "from sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\npipe = Pipeline([\n    (\"imputer\", SimpleImputer(strategy=\"median\", add_indicator=True)),\n    (\"scaler\", StandardScaler()),\n    (\"clf\", LogisticRegression(max_iter=1000)),\n])",
          "note": "Wrapping preprocessing inside scikit-learn Pipelines guarantees identical fold-isolated transformations during cross-validation and inference."
        }
      ],
      "quiz": {
        "question": "Why must StandardScaler.fit() run only on the training split?",
        "options": [
          "To speed up CPU threads",
          "Fitting on all data leaks validation/test mean and variance into training",
          "StandardScaler crashes on test sets"
        ],
        "answer": 1,
        "explanation": "Evaluating with parameters computed from test samples creates optimistically biased offline metrics that fail in production."
      }
    },
    {
      "id": "ai-06",
      "unit": "Math & Data",
      "title": "Train/Val/Test Splits & Cross-Validation",
      "duration": "14 min",
      "intro": "Reliable evaluation splits mirror real-world deployment conditions across random, grouped, stratified, and time-ordered data.",
      "sections": [
        {
          "heading": "Choosing the Right Validation Strategy",
          "body": "Random splits fail catastrophically on time-series or grouped entities (like multiple rows per patient or user), allowing future data or memorized IDs to inflate validation accuracy. Match the splitter strictly to how the model will see unseen inputs.",
          "points": [
            {
              "label": "StratifiedKFold",
              "desc": "Preserves class ratios across folds for imbalanced classification."
            },
            {
              "label": "GroupKFold",
              "desc": "Keeps all samples from the same user/session in either train or val, never both."
            },
            {
              "label": "TimeSeriesSplit",
              "desc": "Expanding-window validation where training always strictly precedes validation."
            }
          ],
          "codeTitle": "time_split.py",
          "codeLang": "python",
          "code": "from sklearn.model_selection import TimeSeriesSplit\n\ntscv = TimeSeriesSplit(n_splits=5)\nfor fold, (tr_idx, va_idx) in enumerate(tscv.split(X)):\n    assert max(tr_idx) < min(va_idx)",
          "note": "Never inspect or tune hyperparameters on the final test holdout; keep it locked until architecture selection is finished."
        }
      ],
      "quiz": {
        "question": "Which split prevents patient ID memorization when one patient has 10 medical scans?",
        "options": [
          "Random 80/20 split",
          "GroupKFold grouped by patient_id",
          "ShuffleSplit"
        ],
        "answer": 1,
        "explanation": "Grouping by patient_id ensures no patient appears in both training and validation splits."
      }
    },
    {
      "id": "ai-07",
      "unit": "Classical ML",
      "title": "Linear Regression, Ridge & Lasso",
      "duration": "14 min",
      "intro": "Regularized linear models establish fast, interpretable baselines and introduce the core bias-variance tradeoff.",
      "sections": [
        {
          "heading": "OLS, L2 (Ridge) & L1 (Lasso) Penalties",
          "body": "Adding alpha ||w||_2^2 (Ridge) shrinks correlated weights evenly to stabilize variance, while alpha ||w||_1 (Lasso) creates diamond constraint corners that drive irrelevant feature weights to exact zero for automatic feature selection.",
          "points": [
            {
              "label": "Bias-Variance",
              "desc": "High regularization increases bias and cuts variance; zero regularization overfits noise."
            },
            {
              "label": "Collinearity",
              "desc": "Correlated predictors make unregularized weights swing wildly with small noise."
            },
            {
              "label": "ElasticNet",
              "desc": "Combines L1 sparsity with L2 stability for wide datasets."
            }
          ],
          "codeTitle": "regularized_reg.py",
          "codeLang": "python",
          "code": "from sklearn.linear_model import RidgeCV\n\nmodel = RidgeCV(alphas=[0.01, 0.1, 1.0, 10.0, 100.0])\nmodel.fit(X_train_scaled, y_train)\nprint(\"Chosen alpha:\", model.alpha_)",
          "note": "Always inspect residual plots versus predicted values to detect non-linear patterns or heteroscedasticity that linear models miss.",
          "diagram": {
            "title": "Bias-Variance Tradeoff Across Model Capacity",
            "kind": "Error Curve",
            "type": "curve",
            "xLabel": "Model Complexity / Decreasing Regularization",
            "yLabel": "Error",
            "series": [
              {
                "label": "Train Error",
                "color": "#34D399",
                "points": [
                  [
                    5,
                    78
                  ],
                  [
                    25,
                    45
                  ],
                  [
                    50,
                    22
                  ],
                  [
                    75,
                    10
                  ],
                  [
                    95,
                    3
                  ]
                ]
              },
              {
                "label": "Validation Error (U-Curve)",
                "color": "#F87171",
                "points": [
                  [
                    5,
                    82
                  ],
                  [
                    25,
                    50
                  ],
                  [
                    50,
                    29
                  ],
                  [
                    75,
                    44
                  ],
                  [
                    95,
                    76
                  ]
                ]
              }
            ]
          },
          "table": {
            "headers": [
              "Penalty",
              "Math Term",
              "Geometric Constraint",
              "Best Used When"
            ],
            "rows": [
              [
                "Ridge (L2)",
                "α Σ w_i²",
                "Smooth circular L2 ball",
                "Many correlated features; need stable weights"
              ],
              [
                "Lasso (L1)",
                "α Σ |w_i|",
                "Sharp diamond corners on axes",
                "High-dimensional sparse feature selection"
              ],
              [
                "ElasticNet",
                "L1 + L2 mix",
                "Rounded sparse polytope",
                "Grouped correlated features + sparsity"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "Which regularization penalty produces exact zero coefficients for sparse feature selection?",
        "options": [
          "L2 Ridge",
          "L1 Lasso",
          "Unregularized OLS"
        ],
        "answer": 1,
        "explanation": "The L1 penalty has sharp corners on the coordinate axes, causing optimal solutions to hit zero for weak features."
      }
    },
    {
      "id": "ai-08",
      "unit": "Classical ML",
      "title": "Logistic Regression & Calibration Metrics",
      "duration": "15 min",
      "intro": "Classification models rank and assign probabilities to discrete outcomes; evaluation depends heavily on threshold selection and class imbalance.",
      "sections": [
        {
          "heading": "Log-Odds, ROC-AUC, PR-AUC & Brier Score",
          "body": "Logistic regression models linear log-odds and squashes them via sigmoid. When positives are rare (e.g., 1% fraud), accuracy of 99% is trivial and useless; Precision-Recall AUC and F-beta scores reveal real minority-class skill, while Brier score checks probability calibration.",
          "points": [
            {
              "label": "ROC-AUC",
              "desc": "Probability that a random positive ranks above a random negative across thresholds."
            },
            {
              "label": "PR-AUC",
              "desc": "More informative under severe class imbalance where false positives overwhelm precision."
            },
            {
              "label": "Threshold Tuning",
              "desc": "Choose decision cutoffs using business cost matrices rather than defaulting to 0.5."
            }
          ],
          "codeTitle": "metrics_eval.py",
          "codeLang": "python",
          "code": "from sklearn.metrics import average_precision_score, roc_auc_score, brier_score_loss\n\ndef evaluate_probs(y_true, probs):\n    return {\n        \"roc_auc\": roc_auc_score(y_true, probs),\n        \"pr_auc\": average_precision_score(y_true, probs),\n        \"brier\": brier_score_loss(y_true, probs),\n    }",
          "note": "Isotonic regression or Platt scaling recalibrates probabilities from tree ensembles before feeding scores into expected-value decisions."
        }
      ],
      "quiz": {
        "question": "Why can 99.5% accuracy still indicate a broken fraud detection model?",
        "options": [
          "Fraud might be 0.5% of data, so predicting all negatives hits 99.5% accuracy with zero recall",
          "Accuracy cannot be computed on binary classes",
          "Sigmoid outputs negative numbers"
        ],
        "answer": 0,
        "explanation": "On imbalanced datasets, raw accuracy rewards predicting only the majority class while missing every target event."
      }
    },
    {
      "id": "ai-09",
      "unit": "Classical ML",
      "title": "Decision Trees, Random Forests & Bagging",
      "duration": "15 min",
      "intro": "Tree ensembles partition feature space with axis-aligned splits, handling non-linearities and missing-friendly interactions with minimal scaling sensitivity.",
      "sections": [
        {
          "heading": "Impurity Splits & Variance Reduction via Bagging",
          "body": "A single deep tree memorizes training noise cleanly (low bias, high variance). Random Forests train hundreds of decorrelated trees on bootstrap row samples and random feature subsets at each split, averaging predictions to slash variance.",
          "points": [
            {
              "label": "Gini / Entropy",
              "desc": "Criteria measuring how mixed class labels are before and after a split."
            },
            {
              "label": "Bootstrap Bagging",
              "desc": "Sampling N rows with replacement leaves ~36.8% out-of-bag (OOB) samples per tree."
            },
            {
              "label": "max_features",
              "desc": "Restricting candidate columns per split prevents one dominant predictor from making all trees identical."
            }
          ],
          "codeTitle": "rf_oob.py",
          "codeLang": "python",
          "code": "from sklearn.ensemble import RandomForestClassifier\n\nrf = RandomForestClassifier(\n    n_estimators=300, max_features=\"sqrt\", oob_score=True, n_jobs=-1, random_state=42\n)\nrf.fit(X_train, y_train)\nprint(\"OOB accuracy:\", round(rf.oob_score_, 4))",
          "note": "Permutation importance on a held-out validation set is far more reliable than tree split-count importance, which is biased toward high-cardinality columns."
        }
      ],
      "quiz": {
        "question": "How does Random Forest reduce variance compared to a single decision tree?",
        "options": [
          "By using deeper leaves",
          "By averaging decorrelated trees trained on bootstrap samples and random feature subsets",
          "By sorting labels alphabetically"
        ],
        "answer": 1,
        "explanation": "Averaging independent or weakly correlated estimators cuts variance roughly proportional to ensemble size and correlation reduction."
      }
    },
    {
      "id": "ai-10",
      "unit": "Classical ML",
      "title": "Gradient Boosting (XGBoost, LightGBM, CatBoost)",
      "duration": "16 min",
      "intro": "Gradient boosted decision trees (GBDTs) remain state-of-the-art for structured tabular data by sequentially fitting shallow trees to negative gradient residuals.",
      "sections": [
        {
          "heading": "Sequential Residual Learning & Shrinkage",
          "body": "Unlike bagging, boosting builds weak shallow trees one after another where each new tree predicts the residual error (first and second loss gradients) left by all prior trees, scaled by a small learning rate eta to prevent overfitting.",
          "points": [
            {
              "label": "Histogram Binning",
              "desc": "LightGBM and XGBoost bin continuous columns into 256 buckets for O(bins) fast split search."
            },
            {
              "label": "Ordered Target Encoding",
              "desc": "CatBoost natively handles categorical strings without leakage."
            },
            {
              "label": "Early Stopping",
              "desc": "Halt adding trees when validation loss fails to improve for N rounds."
            }
          ],
          "codeTitle": "gbdt_early_stop.py",
          "codeLang": "python",
          "code": "from sklearn.ensemble import HistGradientBoostingClassifier\n\nclf = HistGradientBoostingClassifier(\n    learning_rate=0.05, max_leaf_nodes=31, early_stopping=True, validation_fraction=0.1\n)\nclf.fit(X_train, y_train)",
          "note": "Always pair a lower learning_rate (0.02-0.05) with more trees and early stopping rather than cranking learning_rate high."
        }
      ],
      "quiz": {
        "question": "What does each new tree fit in gradient boosting?",
        "options": [
          "Random subsets of columns only",
          "The negative gradient of the loss with respect to current predictions (residuals)",
          "The raw target labels independently"
        ],
        "answer": 1,
        "explanation": "Functional gradient descent adds weak learners proportional to the negative loss gradient to steadily drive residual errors down."
      }
    },
    {
      "id": "ai-11",
      "unit": "Classical ML",
      "title": "SVMs, k-NN & Clustering (K-Means, HDBSCAN)",
      "duration": "14 min",
      "intro": "Distance- and margin-based algorithms discover structure without labels and separate complex boundaries via kernels.",
      "sections": [
        {
          "heading": "Maximum Margins & Unsupervised Grouping",
          "body": "Support Vector Machines maximize the street width separating classes using only support vector boundary points. For unlabeled data, K-Means finds spherical Voronoi clusters around k centroids, whereas density clustering (HDBSCAN) discovers arbitrary shapes and flags noise.",
          "points": [
            {
              "label": "RBF Kernel",
              "desc": "Measures local Gaussian similarity to separate non-linear boundaries implicitly."
            },
            {
              "label": "k-Means++",
              "desc": "Smart centroid initialization that spreads starting centers to avoid poor local minima."
            },
            {
              "label": "Silhouette Score",
              "desc": "Compares intra-cluster cohesion against nearest-cluster separation in [-1, 1]."
            }
          ],
          "codeTitle": "kmeans_eval.py",
          "codeLang": "python",
          "code": "from sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score\n\nkm = KMeans(n_clusters=4, init=\"k-means++\", n_init=\"auto\", random_state=42)\nlabels = km.fit_predict(X_scaled)\nprint(\"Silhouette:\", round(silhouette_score(X_scaled, labels), 3))",
          "note": "Remember that Euclidean distance degrades in high dimensions (curse of dimensionality); reduce noisy dimensions with PCA/UMAP first."
        }
      ],
      "quiz": {
        "question": "Which clustering method handles arbitrary non-spherical shapes and labels sparse points as noise?",
        "options": [
          "K-Means",
          "DBSCAN / HDBSCAN",
          "Linear Regression"
        ],
        "answer": 1,
        "explanation": "Density-based clustering expands dense regions rather than minimizing distance to convex cluster centroids."
      }
    },
    {
      "id": "ai-12",
      "unit": "Classical ML",
      "title": "Dimensionality Reduction & SHAP Explainability",
      "duration": "14 min",
      "intro": "Compressing features removes collinear noise while game-theoretic SHAP values explain individual predictions transparently for regulated domains.",
      "sections": [
        {
          "heading": "PCA, UMAP & Shapley Additive Explanations",
          "body": "PCA finds orthogonal axes of maximum variance linearly, while UMAP preserves local manifold neighborhoods for visualization. SHAP attributes exact marginal contributions of every feature to each prediction relative to a background baseline.",
          "points": [
            {
              "label": "Explained Variance",
              "desc": "Choose k PCA components capturing 95% of cumulative variance."
            },
            {
              "label": "TreeSHAP",
              "desc": "Computes exact Shapley attributions for GBDTs in polynomial time."
            },
            {
              "label": "Local vs Global",
              "desc": "Force plots explain one customer decision; beeswarm plots reveal overall feature effects."
            }
          ],
          "codeTitle": "pca_variance.py",
          "codeLang": "python",
          "code": "from sklearn.decomposition import PCA\n\npca = PCA(n_components=0.95, svd_solver=\"full\")\nZ = pca.fit_transform(X_train_scaled)\nprint(\"Components retained:\", pca.n_components_)",
          "note": "Never use UMAP embeddings to infer global cluster distances; UMAP optimizes local neighborhood topology, not global metric geometry."
        }
      ],
      "quiz": {
        "question": "Why is SHAP preferred over simple split counts for explaining tree predictions?",
        "options": [
          "Split counts run faster",
          "SHAP gives consistent, direction-signed attributions per prediction grounded in game theory",
          "SHAP disables regularization"
        ],
        "answer": 1,
        "explanation": "SHAP satisfies local accuracy and consistency, showing both magnitude and direction (+ or -) for each individual prediction."
      }
    },
    {
      "id": "ai-13",
      "unit": "Deep Learning",
      "title": "PyTorch Tensors, Autograd & Training Loop",
      "duration": "16 min",
      "intro": "Modern deep learning builds dynamic computation graphs where every tensor operation records backward gradient functions automatically.",
      "sections": [
        {
          "heading": "Dynamic Graphs & Explicit Step Discipline",
          "body": "PyTorch tracks operations when requires_grad=True and triggers reverse-mode automatic differentiation when loss.backward() executes. Calling optimizer.zero_grad() before every step prevents gradients from unintentionally summing across minibatches.",
          "points": [
            {
              "label": "zero_grad(set_to_none=True)",
              "desc": "Clears previous gradients efficiently without writing zeros."
            },
            {
              "label": "torch.no_grad()",
              "desc": "Disables graph tracking during validation/inference to slash memory use."
            },
            {
              "label": "model.eval()",
              "desc": "Switches Dropout and BatchNorm from training statistics to deterministic inference mode."
            }
          ],
          "codeTitle": "pytorch_loop.py",
          "codeLang": "python",
          "code": "for x, y in train_loader:\n    optimizer.zero_grad(set_to_none=True)\n    logits = model(x.to(device))\n    loss = criterion(logits, y.to(device))\n    loss.backward()\n    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)\n    optimizer.step()",
          "note": "Forgetting model.eval() during validation causes noisy predictions because Dropout remains active and BatchNorm uses batch stats."
        }
      ],
      "quiz": {
        "question": "What happens if you omit optimizer.zero_grad() in a PyTorch training loop?",
        "options": [
          "Gradients reset automatically",
          "Gradients accumulate across batches by summation",
          "Model weights stay frozen"
        ],
        "answer": 1,
        "explanation": "PyTorch accumulates gradients by default (+=), which is helpful for gradient accumulation across microbatches but wrong otherwise."
      }
    },
    {
      "id": "ai-14",
      "unit": "Deep Learning",
      "title": "Activations, Weight Init & Vanishing Gradients",
      "duration": "15 min",
      "intro": "Deep networks fail to train unless variance stays stable forward through activations and backward through gradients across dozens of layers.",
      "sections": [
        {
          "heading": "ReLU, GELU, SwiGLU & Kaiming/Xavier Init",
          "body": "Sigmoid squashes extremes so derivatives shrink below 0.25 per layer, multiplying to near zero across deep stacks (vanishing gradients). Modern architectures pair residual skip connections with GELU or SwiGLU and variance-preserving initialization.",
          "points": [
            {
              "label": "Xavier/Glorot",
              "desc": "Balances variance Var(W) = 2/(n_in + n_out) for symmetric tanh/linear layers."
            },
            {
              "label": "Kaiming/He",
              "desc": "Uses 2/n_in to compensate for ReLU zeroing half the pre-activations."
            },
            {
              "label": "GELU / SwiGLU",
              "desc": "Smooth non-monotonic gates preferred in modern Transformers and LLMs."
            }
          ],
          "codeTitle": "swiglu.py",
          "codeLang": "python",
          "code": "import torch.nn as nn\nimport torch.nn.functional as F\n\nclass SwiGLU(nn.Module):\n    def __init__(self, d_model, d_ff):\n        super().__init__()\n        self.w_gate = nn.Linear(d_model, d_ff, bias=False)\n        self.w_up = nn.Linear(d_model, d_ff, bias=False)\n        self.w_down = nn.Linear(d_ff, d_model, bias=False)\n    def forward(self, x):\n        return self.w_down(F.silu(self.w_gate(x)) * self.w_up(x))",
          "note": "If training loss starts at NaN or plateaus on epoch 1, inspect layer activation norms and gradient norms for explosion or dead units.",
          "diagram": {
            "title": "Activation Function Curves (Gradient Saturation vs Clean Slope)",
            "kind": "Activation Curve",
            "type": "curve",
            "xLabel": "Pre-Activation z (-4 to +4)",
            "yLabel": "Output f(z)",
            "series": [
              {
                "label": "Sigmoid σ(z)",
                "color": "#F87171",
                "points": [
                  [
                    0,
                    2
                  ],
                  [
                    25,
                    10
                  ],
                  [
                    50,
                    50
                  ],
                  [
                    75,
                    90
                  ],
                  [
                    100,
                    98
                  ]
                ]
              },
              {
                "label": "ReLU max(0,z)",
                "color": "#FACC15",
                "points": [
                  [
                    0,
                    5
                  ],
                  [
                    25,
                    5
                  ],
                  [
                    50,
                    5
                  ],
                  [
                    75,
                    50
                  ],
                  [
                    100,
                    95
                  ]
                ]
              },
              {
                "label": "GELU / SiLU",
                "color": "#34D399",
                "points": [
                  [
                    0,
                    5
                  ],
                  [
                    25,
                    4
                  ],
                  [
                    42,
                    3
                  ],
                  [
                    55,
                    12
                  ],
                  [
                    75,
                    48
                  ],
                  [
                    100,
                    95
                  ]
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why did deep sigmoid networks suffer from vanishing gradients before ReLU and residuals?",
        "options": [
          "Sigmoid outputs are integers",
          "Maximum derivative of sigmoid is 0.25, causing gradients to shrink exponentially backward",
          "Sigmoid lacks parameters"
        ],
        "answer": 1,
        "explanation": "Multiplying factors <= 0.25 over many layers shrinks gradients toward zero for early layers."
      }
    },
    {
      "id": "ai-15",
      "unit": "Deep Learning",
      "title": "Optimizers: Momentum, AdamW & LR Schedules",
      "duration": "15 min",
      "intro": "Adaptive optimizers combine momentum with per-parameter scaling, while decoupled weight decay and warmup schedules stabilize deep training.",
      "sections": [
        {
          "heading": "Why AdamW & Cosine Decay Dominate",
          "body": "Adam tracks running exponential averages of both the gradient mean (first moment) and uncentered variance (second moment). AdamW fixes L2 coupling by applying weight decay directly to weights rather than scaling it by adaptive denominators.",
          "points": [
            {
              "label": "Linear Warmup",
              "desc": "Gradually ramps learning rate from 0 so unstable early variance estimates do not diverge weights."
            },
            {
              "label": "Cosine Annealing",
              "desc": "Smoothly decays LR down toward min_lr so weights settle into wide flat minima."
            },
            {
              "label": "Bias/Norm Exclusion",
              "desc": "Do not apply weight decay to LayerNorm/RMSNorm scales or 1D bias vectors."
            }
          ],
          "codeTitle": "adamw_groups.py",
          "codeLang": "python",
          "code": "decay = [p for n, p in model.named_parameters() if p.ndim >= 2]\nno_decay = [p for n, p in model.named_parameters() if p.ndim < 2]\noptimizer = torch.optim.AdamW([\n    {\"params\": decay, \"weight_decay\": 0.1},\n    {\"params\": no_decay, \"weight_decay\": 0.0},\n], lr=3e-4, betas=(0.9, 0.95))",
          "note": "Never decay RMSNorm/LayerNorm gamma parameters; shrinking normalization scale distorts residual stream magnitudes."
        }
      ],
      "quiz": {
        "question": "How does AdamW differ from Adam with L2 penalty?",
        "options": [
          "AdamW drops momentum",
          "AdamW decouples weight decay from the adaptive gradient variance scaling",
          "AdamW runs only on CPUs"
        ],
        "answer": 1,
        "explanation": "In standard Adam, L2 gets divided by sqrt(v), shrinking effective regularization for large-gradient weights."
      }
    },
    {
      "id": "ai-16",
      "unit": "Deep Learning",
      "title": "Regularization: Dropout, Norm Layers & Augmentations",
      "duration": "15 min",
      "intro": "Stabilizing deep nets requires controlling internal covariate statistics and synthesizing valid invariances into training batches.",
      "sections": [
        {
          "heading": "BatchNorm vs LayerNorm vs RMSNorm",
          "body": "BatchNorm normalizes across the batch dimension (great for CNNs with big batches, problematic for variable sequence lengths or batch=1). LayerNorm and RMSNorm normalize across feature channels per token/sample identically in train and eval.",
          "points": [
            {
              "label": "Pre-Norm Residuals",
              "desc": "Applying norm before Attention/MLP creates an unimpeded gradient highway back to embedding weights."
            },
            {
              "label": "RMSNorm",
              "desc": "Skips mean centering, saving compute while matching LayerNorm accuracy in LLMs."
            },
            {
              "label": "Mixup & Label Smoothing",
              "desc": "Prevents overconfident softmax logits and improves generalization under noisy labels."
            }
          ],
          "codeTitle": "rmsnorm.py",
          "codeLang": "python",
          "code": "class RMSNorm(nn.Module):\n    def __init__(self, dim: int, eps: float = 1e-6):\n        super().__init__()\n        self.weight = nn.Parameter(torch.ones(dim))\n        self.eps = eps\n    def forward(self, x):\n        rms = x.pow(2).mean(dim=-1, keepdim=True).add(self.eps).sqrt()\n        return (x / rms) * self.weight",
          "note": "Whenever using gradient accumulation across tiny microbatches, prefer GroupNorm or LayerNorm over BatchNorm.",
          "table": {
            "headers": [
              "Normalization",
              "Axis Reduced",
              "Train vs Eval Parity",
              "Primary Architecture"
            ],
            "rows": [
              [
                "BatchNorm",
                "(N, H, W) per channel",
                "Uses batch vs EMA stats",
                "CNNs & fixed-shape vision"
              ],
              [
                "LayerNorm",
                "Last feature dim D",
                "Identical at inference",
                "Classic Transformers"
              ],
              [
                "RMSNorm",
                "Root-mean-square over D",
                "Identical, zero mean sub",
                "Modern LLMs (Llama, Mistral)"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why do Transformers use LayerNorm or RMSNorm instead of BatchNorm?",
        "options": [
          "BatchNorm ignores weights",
          "Token feature normalization is independent of batch size and variable sequence padding",
          "RMSNorm uses random noise"
        ],
        "answer": 1,
        "explanation": "Sequence lengths vary per example and small LLM microbatches break batch-level mean/variance estimates."
      }
    },
    {
      "id": "ai-17",
      "unit": "Deep Learning",
      "title": "Mixed Precision (FP16/BF16) & Memory Optimization",
      "duration": "15 min",
      "intro": "GPU compute is bottlenecked more often by memory bandwidth and VRAM capacity than arithmetic throughput; lower-precision training multiplies speed.",
      "sections": [
        {
          "heading": "BF16, GradScaler & Activation Checkpointing",
          "body": "BFloat16 keeps FP32's 8-bit exponent range (eliminating FP16 underflow/overflow without needing loss scaling) while cutting activation and weight memory in half. Activation checkpointing trades extra recomputation during backward pass for huge VRAM savings.",
          "points": [
            {
              "label": "AMP Autocast",
              "desc": "Runs matmuls in BF16/FP16 while keeping reductions, norms, and master weights in FP32."
            },
            {
              "label": "Gradient Accumulation",
              "desc": "Simulates large effective batch sizes across multiple forward/backward steps before optimizer.step()."
            },
            {
              "label": "Activation Checkpointing",
              "desc": "Discards intermediate activations and recomputes them block-by-block in backward."
            }
          ],
          "codeTitle": "amp_train.py",
          "codeLang": "python",
          "code": "with torch.autocast(device_type=\"cuda\", dtype=torch.bfloat16):\n    logits = model(x)\n    loss = criterion(logits, y) / accum_steps\nloss.backward()",
          "note": "Check GPU utilization alongside VRAM; if kernels finish fast while CPU DataLoader stalls, increase num_workers and pin_memory=True."
        }
      ],
      "quiz": {
        "question": "Why does BF16 usually avoid needing dynamic GradScaler loss scaling unlike FP16?",
        "options": [
          "BF16 has 64 bits",
          "BF16 preserves FP32's 8-bit dynamic exponent range",
          "BF16 skips backpropagation"
        ],
        "answer": 1,
        "explanation": "Because BF16 matches FP32's exponent range, tiny gradients rarely underflow to zero."
      }
    },
    {
      "id": "ai-18",
      "unit": "Deep Learning",
      "title": "Hyperparameter Tuning & Debugging Training Runs",
      "duration": "14 min",
      "intro": "Systematic ML engineering catches bugs in 5 minutes on 1 batch rather than burning GPU hours on silent bugs.",
      "sections": [
        {
          "heading": "Overfit One Batch Before Scaling",
          "body": "Always verify loss at initialization matches -ln(1/C) for C classes, then verify the model can memorize 1 single minibatch down to ~0 loss with regularization disabled. Only then scale dataset size and sweep learning rate and weight decay log-uniformly.",
          "points": [
            {
              "label": "Init Loss Check",
              "desc": "A 10-class classifier should start near ln(10) = 2.3026; wide deviation means bad init or label bug."
            },
            {
              "label": "Single-Batch Overfit",
              "desc": "If a model cannot overfit 16 samples, there is a wiring, loss, or label bug."
            },
            {
              "label": "Random/Bayesian Search",
              "desc": "Random search explores important parameters far better than coarse grid search."
            }
          ],
          "codeTitle": "sanity_check.py",
          "codeLang": "python",
          "code": "import math\n\nexpected_init_loss = math.log(num_classes)\nprint(f\"Expected initial cross-entropy: {expected_init_loss:.4f}\")",
          "note": "Keep a strict baseline log of metric changes for every single experiment change; changing three knobs at once hides which caused regression."
        }
      ],
      "quiz": {
        "question": "What does it prove if your neural network cannot drive loss near zero on a single 16-example batch?",
        "options": [
          "You need 10x more training data",
          "There is a bug in your forward pass, loss function, optimizer step, or labels",
          "Dropout is missing"
        ],
        "answer": 1,
        "explanation": "Any healthy network with sufficient capacity must memorize a tiny batch easily when regularization is off."
      }
    },
    {
      "id": "ai-19",
      "unit": "Vision & Sequences",
      "title": "CNNs: Convolutions, Strides & Residual Blocks",
      "duration": "15 min",
      "intro": "Convolutional layers exploit spatial translation equivariance and local weight sharing to process high-resolution images efficiently.",
      "sections": [
        {
          "heading": "Receptive Fields & ResNet Skip Connections",
          "body": "Stacking 3x3 kernels expands the receptive field cleanly with fewer parameters than large kernels. Residual connections y = F(x) + x allow gradients to bypass hundreds of convolutional blocks untouched, solving degradation in ultra-deep vision backbones.",
          "points": [
            {
              "label": "Depthwise Separable",
              "desc": "Splits spatial filtering and 1x1 channel mixing (MobileNet) for 8-9x fewer FLOPs."
            },
            {
              "label": "Dilated Convs",
              "desc": "Enlarge receptive fields for segmentation without shrinking spatial resolution."
            },
            {
              "label": "Global Avg Pooling",
              "desc": "Replaces huge dense heads at the end of CNNs to prevent overfitting and accept flexible sizes."
            }
          ],
          "codeTitle": "res_block.py",
          "codeLang": "python",
          "code": "class ResBlock(nn.Module):\n    def __init__(self, ch):\n        super().__init__()\n        self.net = nn.Sequential(\n            nn.Conv2d(ch, ch, 3, padding=1, bias=False),\n            nn.BatchNorm2d(ch), nn.ReLU(inplace=True),\n            nn.Conv2d(ch, ch, 3, padding=1, bias=False),\n            nn.BatchNorm2d(ch),\n        )\n    def forward(self, x):\n        return F.relu(x + self.net(x))",
          "note": "Watch out for BatchNorm followed immediately after Conv2d—disable Conv bias because BatchNorm mean subtraction cancels any additive bias anyway.",
          "diagram": {
            "title": "ResNet Skip Identity Highway (y = F(x) + x)",
            "kind": "Neural Architecture",
            "type": "flow",
            "steps": [
              {
                "label": "Input x",
                "sub": "Shape (B, C, H, W)",
                "highlight": true
              },
              {
                "label": "Conv 3×3 + BN + ReLU",
                "sub": "Spatial feature filter"
              },
              {
                "label": "Conv 3×3 + BN",
                "sub": "Residual delta F(x)"
              },
              {
                "label": "Add x + F(x) → ReLU",
                "sub": "Unimpeded gradient flow",
                "highlight": true
              }
            ],
            "loopBack": "Direct identity skip preserves gradients across 100+ layers"
          }
        }
      ],
      "quiz": {
        "question": "Why should Conv2d set bias=False when immediately followed by BatchNorm2d?",
        "options": [
          "Bias breaks backpropagation",
          "BatchNorm subtracts batch mean, completely canceling out any constant Conv bias",
          "PyTorch forbids bias with Conv2d"
        ],
        "answer": 1,
        "explanation": "Subtracting the channel mean removes constant offsets before BatchNorm applies its own learned beta shift."
      }
    },
    {
      "id": "ai-20",
      "unit": "Vision & Sequences",
      "title": "Object Detection, Segmentation & Vision Transformers",
      "duration": "15 min",
      "intro": "Modern computer vision spans bounding-box localization, pixel masks, and global patch-based attention architectures.",
      "sections": [
        {
          "heading": "YOLO, U-Net & Patch-Based ViTs",
          "body": "Detectors predict class probabilities plus bounding-box offsets filtered with Non-Maximum Suppression (NMS) or end-to-end set matching (DETR). Vision Transformers split images into 16x16 patch embeddings and apply self-attention across the entire image from layer 1.",
          "points": [
            {
              "label": "IoU Metric",
              "desc": "Intersection over Union measures box/mask overlap from 0 to 1."
            },
            {
              "label": "U-Net Skip Bridges",
              "desc": "Combine encoder spatial detail with decoder semantics for medical/pixel segmentation."
            },
            {
              "label": "Pretrained Backbones",
              "desc": "Fine-tune DINOv2/CLIP/SigLIP encoders instead of training Vision Transformers from scratch on small datasets."
            }
          ],
          "codeTitle": "iou_box.py",
          "codeLang": "python",
          "code": "def box_iou(a, b):  # [x1, y1, x2, y2]\n    ix1, iy1 = max(a[0], b[0]), max(a[1], b[1])\n    ix2, iy2 = min(a[2], b[2]), min(a[3], b[3])\n    inter = max(0.0, ix2 - ix1) * max(0.0, iy2 - iy1)\n    area_a = (a[2] - a[0]) * (a[3] - a[1])\n    area_b = (b[2] - b[0]) * (b[3] - b[1])\n    return inter / (area_a + area_b - inter + 1e-9)",
          "note": "ViTs lack CNN spatial inductive bias, so they overfit badly on <50k images unless initialized from large-scale pretraining."
        }
      ],
      "quiz": {
        "question": "What role do skip connections play between encoder and decoder in a U-Net?",
        "options": [
          "Compress latent vectors",
          "Preserve fine spatial boundary coordinates lost during downsampling",
          "Eliminate softmax"
        ],
        "answer": 1,
        "explanation": "Downsampling discards high-frequency pixel localization; skip connections restore crisp edges in segmentation masks."
      }
    },
    {
      "id": "ai-21",
      "unit": "Vision & Sequences",
      "title": "Transfer Learning, Embeddings & CLIP Contrastive Models",
      "duration": "15 min",
      "intro": "Pretrained foundation models map images, text, and audio into aligned shared embedding spaces usable for zero-shot classification and semantic search.",
      "sections": [
        {
          "heading": "InfoNCE Contrastive Learning",
          "body": "CLIP trains image and text encoders jointly with symmetric InfoNCE loss: matching image-caption pairs along the batch diagonal attract via cosine similarity while mismatched off-diagonal pairs repel.",
          "points": [
            {
              "label": "Linear Probing",
              "desc": "Freeze backbone weights and train only a tiny classification head first."
            },
            {
              "label": "Gradual Unfreezing",
              "desc": "Unfreeze upper blocks with 10x smaller learning rates than the new head."
            },
            {
              "label": "Temperature Tau",
              "desc": "Learnable logit scale sharpens softmax over normalized unit embeddings."
            }
          ],
          "codeTitle": "contrastive_loss.py",
          "codeLang": "python",
          "code": "def clip_loss(img_emb, txt_emb, temp=0.07):\n    img = F.normalize(img_emb, dim=-1)\n    txt = F.normalize(txt_emb, dim=-1)\n    logits = (img @ txt.T) / temp\n    labels = torch.arange(len(img), device=img.device)\n    return 0.5 * (F.cross_entropy(logits, labels) + F.cross_entropy(logits.T, labels))",
          "note": "Larger contrastive batch sizes provide harder negatives inside each batch, sharply improving representation quality."
        }
      ],
      "quiz": {
        "question": "Why use a lower learning rate on pretrained backbone layers during fine-tuning?",
        "options": [
          "To reduce GPU memory",
          "To avoid destroying general visual/semantic features with noisy initial gradients from the random head",
          "To force zero gradients"
        ],
        "answer": 1,
        "explanation": "Discriminative learning rates protect well-trained early features while allowing the randomly initialized head to adapt rapidly."
      }
    },
    {
      "id": "ai-22",
      "unit": "Vision & Sequences",
      "title": "Diffusion Models & Generative Image Synthesis",
      "duration": "16 min",
      "intro": "Diffusion models learn to reverse a gradual Gaussian noising process, transforming pure noise into sharp photorealistic data step by step.",
      "sections": [
        {
          "heading": "Forward Noising, Score Matching & Classifier-Free Guidance",
          "body": "Latent Diffusion Models (Stable Diffusion, Flux) compress images 8x into a VAE latent space first so denoising UNets/DiTs operate cheaply. Classifier-free guidance steers conditional generations by extrapolating away from unconditional noise predictions.",
          "points": [
            {
              "label": "Latent VAE Space",
              "desc": "Removes imperceptible high-frequency pixel redundancy before diffusion."
            },
            {
              "label": "Flow Matching",
              "desc": "Predicts straight velocity trajectories between noise and data for fewer sampling steps."
            },
            {
              "label": "CFG Scale",
              "desc": "Guidance scale w balances prompt adherence against sample diversity."
            }
          ],
          "codeTitle": "cfg_step.py",
          "codeLang": "python",
          "code": "def guided_noise(eps_uncond, eps_cond, scale=7.5):\n    return eps_uncond + scale * (eps_cond - eps_uncond)",
          "note": "Setting CFG scale too high (>12) causes oversaturated artifacts and contrast clipping."
        }
      ],
      "quiz": {
        "question": "Why do Latent Diffusion Models denoise inside a VAE latent space instead of raw RGB pixels?",
        "options": [
          "VAEs remove color channels",
          "Latents compress spatial resolution (e.g. 8x), drastically reducing attention and UNet compute",
          "PyTorch lacks RGB support"
        ],
        "answer": 1,
        "explanation": "Working on 64x64 latents instead of 512x512 RGB images reduces quadratic spatial compute by more than an order of magnitude."
      }
    },
    {
      "id": "ai-23",
      "unit": "Vision & Sequences",
      "title": "RNNs, LSTMs & Time-Series Forecasting",
      "duration": "14 min",
      "intro": "Recurrent networks process sequential steps with hidden state compression, teaching crucial baselines for temporal modeling.",
      "sections": [
        {
          "heading": "Gated Recurrence vs Temporal Convolutions & Attention",
          "body": "Vanilla RNNs forget distant inputs quickly across time steps. LSTMs add an explicit additive cell state highway controlled by forget, input, and output gates, though modern long sequences prefer Transformers or state-space models (Mamba) for parallelizable training.",
          "points": [
            {
              "label": "Teacher Forcing",
              "desc": "Feeds ground-truth previous tokens during training, risking exposure bias at inference."
            },
            {
              "label": "Lag & Calendar Features",
              "desc": "On tabular business forecasting, GBDTs with lags often beat deep sequence nets."
            },
            {
              "label": "Hidden State Reset",
              "desc": "Detach hidden states between independent sequence chunks during truncated BPTT."
            }
          ],
          "codeTitle": "lstm_head.py",
          "codeLang": "python",
          "code": "lstm = nn.LSTM(input_size=16, hidden_size=64, num_layers=2, batch_first=True)\nout, (h_n, c_n) = lstm(seq_x)  # out: (B, T, 64)\npred = out[:, -1, :]            # Last timestep summary",
          "note": "Benchmark tabular time-series against seasonal naive and LightGBM lag baselines before deploying heavy deep sequence models."
        }
      ],
      "quiz": {
        "question": "Why do Transformers train much faster than LSTMs on long sequences?",
        "options": [
          "Transformers omit matrix multiplies",
          "Self-attention computes all token positions in parallel instead of waiting step-by-step sequentially",
          "LSTMs require integers"
        ],
        "answer": 1,
        "explanation": "Recurrence creates an O(T) sequential dependency chain during training, whereas self-attention parallelizes across all tokens at once."
      }
    },
    {
      "id": "ai-24",
      "unit": "Transformers & LLMs",
      "title": "Tokenization: BPE, WordPiece & Unigram",
      "duration": "14 min",
      "intro": "Subword tokenizers balance vocabulary size and sequence length so models handle rare words, code, numbers, and multilingual text cleanly.",
      "sections": [
        {
          "heading": "Byte-Pair Encoding & Token Quirks",
          "body": "Byte-level BPE starts from raw UTF-8 bytes (zero out-of-vocabulary UNK tokens) and iteratively merges the most frequent adjacent pairs in a training corpus until reaching a vocabulary budget like 50k-128k tokens.",
          "points": [
            {
              "label": "UTF-8 Byte Fallback",
              "desc": "Guarantees any Unicode emoji or script encodes losslessly."
            },
            {
              "label": "Whitespace Sensitivity",
              "desc": "Leading spaces merge into tokens, changing token IDs for identical words."
            },
            {
              "label": "Fertility Ratio",
              "desc": "Larger vocabularies shorten token sequences per sentence, boosting inference speed and multilingual parity."
            }
          ],
          "codeTitle": "bpe_concept.py",
          "codeLang": "python",
          "code": "from collections import Counter\n\ndef count_pairs(words):\n    pairs = Counter()\n    for word, freq in words.items():\n        syms = word.split()\n        for a, b in zip(syms, syms[1:]):\n            pairs[(a, b)] += freq\n    return pairs",
          "note": "Many classic LLM mistakes (counting letters in 'strawberry', arithmetic glitches) stem from subword tokenization hiding character boundaries."
        }
      ],
      "quiz": {
        "question": "Why does byte-level BPE eliminate <UNK> out-of-vocabulary errors?",
        "options": [
          "It deletes unknown characters",
          "Any UTF-8 text decomposes into base 256 byte tokens present in the vocabulary",
          "It uses regex dictionaries"
        ],
        "answer": 1,
        "explanation": "Including all 256 single bytes ensures every possible string encodes deterministically."
      }
    },
    {
      "id": "ai-25",
      "unit": "Transformers & LLMs",
      "title": "Scaled Dot-Product & Multi-Head Self-Attention",
      "duration": "16 min",
      "intro": "Self-attention dynamically routes context across tokens in O(1) path length, replacing fixed recurrent bottlenecks with content-based addressing.",
      "sections": [
        {
          "heading": "Query-Key-Value & Why We Divide by sqrt(d_k)",
          "body": "Each token projects to Query, Key, and Value vectors. High dot-product variance scales with dimension d_k and would push softmax into saturated near-zero gradients; scaling by 1/sqrt(d_k) restores unit variance. Multi-head attention splits channels into parallel heads specializing in syntax, coreference, and position.",
          "points": [
            {
              "label": "Causal Mask",
              "desc": "Lower-triangular mask sets future keys to -inf before softmax during autoregressive training."
            },
            {
              "label": "GQA / MQA",
              "desc": "Grouped-Query Attention shares Key/Value heads across Query groups to shrink inference KV cache."
            },
            {
              "label": "FlashAttention",
              "desc": "Tiles softmax blocks into GPU SRAM to compute exact attention without materializing the N^2 matrix in HBM."
            }
          ],
          "codeTitle": "mha_core.py",
          "codeLang": "python",
          "code": "import math, torch\nimport torch.nn.functional as F\n\ndef attention(Q, K, V, causal=True):\n    d_k = Q.size(-1)\n    scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d_k)\n    if causal:\n        T = Q.size(-2)\n        mask = torch.triu(torch.ones(T, T, device=Q.device, dtype=torch.bool), diagonal=1)\n        scores = scores.masked_fill(mask, float(\"-inf\"))\n    return F.softmax(scores, dim=-1) @ V",
          "note": "Never materialize dense O(N^2) attention matrices at 32k+ context; rely on F.scaled_dot_product_attention which auto-dispatches FlashAttention.",
          "diagram": {
            "title": "Scaled Dot-Product Attention Mechanics",
            "kind": "Transformer Block",
            "type": "flow",
            "steps": [
              {
                "label": "Project Q, K, V",
                "sub": "Split across H heads"
              },
              {
                "label": "Q·K^T / √d_k",
                "sub": "Prevent softmax saturation",
                "highlight": true
              },
              {
                "label": "Causal Mask + Softmax",
                "sub": "Zero future attention"
              },
              {
                "label": "Attn · V → W_o",
                "sub": "Contextual token mix"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why do we divide attention dot products by sqrt(d_k) before softmax?",
        "options": [
          "To halve GPU memory",
          "To keep dot-product variance near 1 so softmax does not saturate with vanishing gradients",
          "To enforce causality"
        ],
        "answer": 1,
        "explanation": "If Q and K have unit-variance components, their dot product has variance d_k; dividing by sqrt(d_k) normalizes variance back to 1."
      }
    },
    {
      "id": "ai-26",
      "unit": "Transformers & LLMs",
      "title": "RoPE Positional Embeddings, KV Cache & Decoding",
      "duration": "16 min",
      "intro": "Self-attention is permutation equivariant without position encoding, while fast autoregressive text generation relies on caching past Key/Value tensors.",
      "sections": [
        {
          "heading": "Rotary Position Embeddings (RoPE) & Autoregressive Caching",
          "body": "RoPE encodes relative distance by rotating paired dimensions of Q and K vectors by position-dependent angles so Q_m . K_n depends purely on relative offset (m - n). During generation, caching computed K and V avoids recomputing the prompt on every new token.",
          "points": [
            {
              "label": "KV Cache Size",
              "desc": "2 * layers * kv_heads * head_dim * seq_len * bytes determines serving VRAM concurrency."
            },
            {
              "label": "Temperature & Top-P",
              "desc": "Scale logits before sampling and truncate the cumulative probability tail at p (nucleus)."
            },
            {
              "label": "Speculative Decoding",
              "desc": "Small draft model proposes k tokens verified in parallel by the target model with exact distribution preservation."
            }
          ],
          "codeTitle": "sampling.py",
          "codeLang": "python",
          "code": "def top_p_sample(logits, temperature=0.8, top_p=0.9):\n    probs = F.softmax(logits / max(temperature, 1e-5), dim=-1)\n    sorted_probs, idx = torch.sort(probs, descending=True)\n    cum = torch.cumsum(sorted_probs, dim=-1)\n    mask = (cum - sorted_probs) > top_p\n    sorted_probs[mask] = 0.0\n    sorted_probs /= sorted_probs.sum(dim=-1, keepdim=True)\n    return idx.gather(-1, torch.multinomial(sorted_probs, 1))",
          "note": "Set temperature=0 (greedy argmax) for deterministic JSON extraction and unit-test reproducibility."
        }
      ],
      "quiz": {
        "question": "What problem does the KV cache solve during LLM token generation?",
        "options": [
          "Removes tokenization",
          "Prevents recomputing Keys and Values for all previous tokens at every generated step",
          "Compresses weights to 1 bit"
        ],
        "answer": 1,
        "explanation": "Caching past K and V reduces per-step decoding complexity from quadratic per token back to linear attention over the cache."
      }
    },
    {
      "id": "ai-27",
      "unit": "Transformers & LLMs",
      "title": "Pretraining Scaling Laws & Mixture of Experts (MoE)",
      "duration": "15 min",
      "intro": "Chinchilla scaling laws quantify compute-optimal ratios of parameters to tokens, while Sparse MoE decouples total knowledge capacity from per-token FLOPs.",
      "sections": [
        {
          "heading": "Compute-Optimal Scaling & Sparse Routing",
          "body": "Chinchilla showed that balancing model size N and training tokens D (~20 tokens per parameter for compute-optimal training, and even higher for inference efficiency) maximizes capability per FLOP. MoE layers route each token to only top-k (e.g., 2 of 8 or 64) MLP experts.",
          "points": [
            {
              "label": "Active vs Total Params",
              "desc": "Mixtral/DeepSeek activate a fraction of weights per token for fast inference."
            },
            {
              "label": "Load Balancing Loss",
              "desc": "Auxiliary router loss prevents all tokens collapsing onto just one favorite expert."
            },
            {
              "label": "Over-Training Smaller Models",
              "desc": "Serving workloads favor smaller models trained far past Chinchilla ratio (e.g., 8B on 15T tokens)."
            }
          ],
          "codeTitle": "moe_router.py",
          "codeLang": "python",
          "code": "def route_topk(hidden, gate_w, k=2):\n    logits = hidden @ gate_w            # (B*T, E)\n    weights, indices = torch.topk(F.softmax(logits, dim=-1), k=k, dim=-1)\n    weights = weights / weights.sum(dim=-1, keepdim=True)\n    return weights, indices",
          "note": "MoE models cut per-token FLOPs dramatically, yet all experts must still fit in distributed GPU VRAM.",
          "diagram": {
            "title": "Sparse Mixture of Experts (Top-2 Token Routing)",
            "kind": "MoE Routing Graph",
            "type": "graph",
            "width": 680,
            "height": 220,
            "nodeRadius": 24,
            "nodes": [
              {
                "id": "TOK",
                "x": 85,
                "y": 110,
                "label": "Token",
                "highlight": true
              },
              {
                "id": "RTR",
                "x": 245,
                "y": 110,
                "label": "Router",
                "sub": "Top-K",
                "highlight": true
              },
              {
                "id": "E1",
                "x": 430,
                "y": 45,
                "label": "Exp 1",
                "highlight": true
              },
              {
                "id": "E2",
                "x": 430,
                "y": 110,
                "label": "Exp 2"
              },
              {
                "id": "E3",
                "x": 430,
                "y": 175,
                "label": "Exp 3",
                "highlight": true
              },
              {
                "id": "OUT",
                "x": 600,
                "y": 110,
                "label": "Sum",
                "sub": "Weighted",
                "highlight": true
              }
            ],
            "edges": [
              {
                "from": "TOK",
                "to": "RTR",
                "directed": true,
                "highlight": true
              },
              {
                "from": "RTR",
                "to": "E1",
                "weight": "0.68",
                "directed": true,
                "highlight": true
              },
              {
                "from": "RTR",
                "to": "E2",
                "weight": "0.04",
                "directed": true,
                "dashed": true
              },
              {
                "from": "RTR",
                "to": "E3",
                "weight": "0.32",
                "directed": true,
                "highlight": true
              },
              {
                "from": "E1",
                "to": "OUT",
                "directed": true,
                "highlight": true
              },
              {
                "from": "E3",
                "to": "OUT",
                "directed": true,
                "highlight": true
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What is the main operational tradeoff of Mixture-of-Experts (MoE) LLMs?",
        "options": [
          "Slow training gradients",
          "Faster per-token inference FLOPs, but total VRAM must still hold all experts",
          "Loss of causal masking"
        ],
        "answer": 1,
        "explanation": "Sparse routing saves compute per token while paying memory footprint for every expert across devices."
      }
    },
    {
      "id": "ai-28",
      "unit": "Transformers & LLMs",
      "title": "Instruction Tuning, RLHF & DPO Alignment",
      "duration": "16 min",
      "intro": "Base language models predict next internet text; post-training transforms raw next-token predictors into helpful, format-following assistants.",
      "sections": [
        {
          "heading": "SFT, PPO & Direct Preference Optimization (DPO)",
          "body": "Supervised Fine-Tuning (SFT) teaches chat formatting on curated prompt/response pairs (masking user prompt tokens out of the loss). Preference optimization (RLHF/PPO, DPO, GRPO) trains models to prefer chosen answers over rejected ones relative to a KL-constrained reference model.",
          "points": [
            {
              "label": "Loss Masking",
              "desc": "Set user prompt token labels to -100 so the model learns assistant behavior, not copying user inputs."
            },
            {
              "label": "DPO Objective",
              "desc": "Optimizes preference probability directly in closed form without training a separate reward model."
            },
            {
              "label": "Verifiable Rewards (RLVR)",
              "desc": "Grades code tests and math outputs objectively to elicit step-by-step reasoning."
            }
          ],
          "codeTitle": "dpo_loss.py",
          "codeLang": "python",
          "code": "def dpo_loss(pi_win, pi_lose, ref_win, ref_lose, beta=0.1):\n    # Inputs are sequence log-probabilities under policy (pi) and reference (ref)\n    logit = beta * ((pi_win - ref_win) - (pi_lose - ref_lose))\n    return -F.logsigmoid(logit).mean()",
          "note": "Data quality beats dataset volume in SFT: 1,000 carefully verified responses consistently outperform 100k noisy scraped pairs."
        }
      ],
      "quiz": {
        "question": "Why do SFT pipelines set label IDs of the user prompt tokens to -100?",
        "options": [
          "To reverse token order",
          "PyTorch cross_entropy ignores -100 so loss only supervises assistant output tokens",
          "To enable dropout"
        ],
        "answer": 1,
        "explanation": "Masking user tokens concentrates capacity on generating accurate assistant completions."
      }
    },
    {
      "id": "ai-29",
      "unit": "RAG, Fine-Tuning & MLOps",
      "title": "LoRA & QLoRA Parameter-Efficient Fine-Tuning",
      "duration": "16 min",
      "intro": "Updating billions of parameters requires massive GPU clusters; LoRA adapts frozen foundation weights using tiny trainable low-rank matrices.",
      "sections": [
        {
          "heading": "Low-Rank Adapters & 4-Bit Base Quantization",
          "body": "LoRA freezes W_0 and adds Delta W = (alpha / r) * B @ A where r << d. Initialize A randomly and B = 0 so at step 0 the adapter adds zero perturbation. QLoRA stores the frozen base in 4-bit NormalFloat (NF4) while training BF16 adapters, fitting 70B fine-tuning onto single GPUs.",
          "points": [
            {
              "label": "Rank r & Alpha",
              "desc": "Start with r=16, alpha=32 across all attention and MLP linear projections."
            },
            {
              "label": "Zero-Latency Merge",
              "desc": "After training, fold W_final = W_0 + (alpha/r) B @ A into base weights for zero serving overhead."
            },
            {
              "label": "When to Fine-Tune vs RAG",
              "desc": "Fine-tune for style, domain format, or latency; use RAG for live changing facts."
            }
          ],
          "codeTitle": "lora_linear.py",
          "codeLang": "python",
          "code": "class LoRALinear(nn.Module):\n    def __init__(self, base: nn.Linear, r: int = 8, alpha: float = 16.0):\n        super().__init__()\n        self.base = base.requires_grad_(False)\n        self.A = nn.Parameter(torch.randn(r, base.in_features) * 0.01)\n        self.B = nn.Parameter(torch.zeros(base.out_features, r))\n        self.scale = alpha / r\n    def forward(self, x):\n        return self.base(x) + ((x @ self.A.T) @ self.B.T) * self.scale",
          "note": "Target MLP gate/up/down layers in addition to q/k/v/o projections; adapting only q_proj and v_proj underperforms on style/coding tasks."
        }
      ],
      "quiz": {
        "question": "Why is matrix B initialized to zeros in LoRA?",
        "options": [
          "To halve memory",
          "So Delta W = BA starts at 0, preserving exact pretrained model behavior at step 0",
          "To zero out base weights"
        ],
        "answer": 1,
        "explanation": "Starting at identity avoids corrupting pretrained representations when training begins."
      }
    },
    {
      "id": "ai-30",
      "unit": "RAG, Fine-Tuning & MLOps",
      "title": "Dense Embeddings, Chunking & Vector Indexes (HNSW)",
      "duration": "15 min",
      "intro": "Retrieval-Augmented Generation grounds LLMs in private, verifiable documents without retraining weights.",
      "sections": [
        {
          "heading": "Semantic Chunking & Approximate Nearest Neighbors",
          "body": "Fixed character splits cut code blocks and tables in half. Structural chunking splits along headings and paragraphs with ~15% overlap and preserves parent hierarchy metadata. HNSW (Hierarchical Navigable Small World) graphs achieve sub-10ms approximate similarity search across millions of vectors.",
          "points": [
            {
              "label": "HNSW Tuning",
              "desc": "M controls graph edges per node; efSearch trades query recall against latency."
            },
            {
              "label": "Contextual Headers",
              "desc": "Prepend document title and section breadcrumbs to each chunk before embedding."
            },
            {
              "label": "Index Isolation",
              "desc": "Enforce tenant/ACL metadata filters directly inside the vector query before generation."
            }
          ],
          "codeTitle": "chunk_text.py",
          "codeLang": "python",
          "code": "def sliding_chunks(words, size=250, overlap=40):\n    step = max(1, size - overlap)\n    return [\" \".join(words[i:i + size]) for i in range(0, len(words), step)]",
          "note": "Never rely purely on top-k cosine vector search for exact part numbers, error codes, or acronyms—dense embeddings smear exact lexical matches."
        }
      ],
      "quiz": {
        "question": "Why does pure dense vector retrieval fail on queries containing exact error codes like ERR_5092?",
        "options": [
          "Vectors ignore numbers completely",
          "Semantic embeddings capture topic similarity well but blur exact rare identifiers better matched by BM25",
          "HNSW sorts alphabetically"
        ],
        "answer": 1,
        "explanation": "Hybrid search combining BM25 keyword scoring with dense vector similarity recovers both conceptual meaning and exact string tokens."
      }
    },
    {
      "id": "ai-31",
      "unit": "RAG, Fine-Tuning & MLOps",
      "title": "Hybrid Search (BM25 + RRF) & Cross-Encoder Reranking",
      "duration": "15 min",
      "intro": "Production retrieval combines fast sparse+dense first-stage recall with high-precision cross-encoder reranking.",
      "sections": [
        {
          "heading": "Two-Stage Retrieval Pipeline",
          "body": "Reciprocal Rank Fusion (RRF) merges ranked lists from BM25 and vector search cleanly without needing score calibration. Next, a cross-encoder scores the query and top-40 candidate passages jointly through full self-attention to return the best 5 chunks.",
          "points": [
            {
              "label": "RRF Formula",
              "desc": "Score = sum 1 / (k + rank_i), typically k = 60, immune to incompatible BM25 vs cosine scales."
            },
            {
              "label": "Bi-Encoder vs Cross-Encoder",
              "desc": "Bi-encoders precompute chunk embeddings fast; cross-encoders run full attention per pair for much higher precision."
            },
            {
              "label": "Citations & Grounding",
              "desc": "Pass chunk IDs to the LLM and verify every citation ID exists in retrieved context."
            }
          ],
          "codeTitle": "rrf_fusion.py",
          "codeLang": "python",
          "code": "def rrf_fuse(rankings: list[list[str]], k: int = 60) -> list[tuple[str, float]]:\n    scores = {}\n    for ranked in rankings:\n        for rank, doc_id in enumerate(ranked, start=1):\n            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)\n    return sorted(scores.items(), key=lambda x: x[1], reverse=True)",
          "note": "Measure retrieval Recall@5 separately from LLM answer quality; bad RAG answers are retrieval bugs >70% of the time.",
          "diagram": {
            "title": "Production Two-Stage Hybrid RAG Pipeline",
            "kind": "Retrieval Flow",
            "type": "flow",
            "steps": [
              {
                "label": "User Query",
                "sub": "ACL tenant filter bound"
              },
              {
                "label": "BM25 + Dense HNSW",
                "sub": "Lexical & semantic recall"
              },
              {
                "label": "RRF Fusion (k=60)",
                "sub": "Scale-free merge"
              },
              {
                "label": "Cross-Encoder",
                "sub": "Rerank top 40 → top 5",
                "highlight": true
              },
              {
                "label": "Grounded LLM",
                "sub": "Verified inline citations"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why use a cross-encoder only as a second-stage reranker on top-40 results rather than over the whole corpus?",
        "options": [
          "Cross-encoders lack gradients",
          "Cross-encoders must run forward attention jointly on (query, doc) pairs, making full-corpus scan far too slow",
          "RRF forbids large inputs"
        ],
        "answer": 1,
        "explanation": "Because doc embeddings cannot be precomputed independently in a cross-encoder, running it on millions of chunks is computationally prohibitive."
      }
    },
    {
      "id": "ai-32",
      "unit": "RAG, Fine-Tuning & MLOps",
      "title": "Evaluation Harnesses, LLM-as-a-Judge & Faithfulness",
      "duration": "15 min",
      "intro": "Vibe-checking prompts in a playground guarantees silent regressions; disciplined ML teams run automated benchmark suites on every change.",
      "sections": [
        {
          "heading": "Golden Datasets, RAG Triad & Position Bias",
          "body": "Evaluate three distinct RAG pillars: Context Relevance, Groundedness/Faithfulness (are claims supported by retrieved chunks without hallucination?), and Answer Relevance. When using an LLM judge, mitigate position bias by scoring pairs in both orders and requiring structured reasoning before the score.",
          "points": [
            {
              "label": "Deterministic Checks First",
              "desc": "Test JSON schemas, latency, refusal accuracy, and regex invariants cheaply before calling judges."
            },
            {
              "label": "Pairwise Blind Eval",
              "desc": "Compare system A vs B on swapped ordering to eliminate verbosity/first-position bias."
            },
            {
              "label": "Human Calibration",
              "desc": "Verify judge rubric agreement (Cohen's kappa) against 100 human-labeled examples."
            }
          ],
          "codeTitle": "faithfulness_check.py",
          "codeLang": "python",
          "code": "def check_citations(answer_ids: set[str], retrieved_ids: set[str]) -> bool:\n    # Reject fabricated citations not actually present in the prompt context\n    return answer_ids.issubset(retrieved_ids)",
          "note": "Never let an LLM judge grade with the exact same bias/model without cross-checking deterministic metrics and human spot audits."
        }
      ],
      "quiz": {
        "question": "How do you control position bias when using an LLM judge for A/B comparisons?",
        "options": [
          "Pick longer outputs",
          "Run comparisons in both orders (A, B) and (B, A) and check consistency",
          "Remove prompts"
        ],
        "answer": 1,
        "explanation": "Judges often favor whichever response appears first; swapping slots exposes inconsistent preferences."
      }
    },
    {
      "id": "ai-33",
      "unit": "RAG, Fine-Tuning & MLOps",
      "title": "Model Serving, Quantization & Continuous Batching",
      "duration": "16 min",
      "intro": "Serving LLMs cost-effectively requires memory-bandwidth engineering: quantization, PagedAttention, and iteration-level scheduling.",
      "sections": [
        {
          "heading": "PagedAttention, INT4 AWQ & Continuous Batching",
          "body": "Static batching leaves GPUs idle waiting for the longest output in a batch to finish. Continuous batching inserts new waiting requests on every single decode token iteration, while PagedAttention virtualizes KV cache pages so fragmentation drops near zero.",
          "points": [
            {
              "label": "AWQ / GPTQ / FP8",
              "desc": "Keep salient outlier weights accurate while quantizing remaining weights for 2-4x memory savings."
            },
            {
              "label": "TTFT vs TPOT",
              "desc": "Track Time-To-First-Token (prefill compute-bound) and Time-Per-Output-Token (decode bandwidth-bound)."
            },
            {
              "label": "Prefix Caching",
              "desc": "Reuse shared KV cache blocks across requests sharing identical long system prompts."
            }
          ],
          "codeTitle": "quant_savings.py",
          "codeLang": "python",
          "code": "def weight_vram_gb(params_billions: float, bits: int) -> float:\n    return (params_billions * 1e9 * (bits / 8)) / (1024 ** 3)\n\nprint(\"8B FP16 GB:\", round(weight_vram_gb(8, 16), 2))\nprint(\"8B INT4 GB:\", round(weight_vram_gb(8, 4), 2))",
          "note": "Decode latency is dominated by reading model weights + KV cache from GPU HBM on every generated token, not arithmetic FLOPs.",
          "diagram": {
            "title": "LLM Serving Throughput: Static vs Continuous Iteration Batching",
            "kind": "GPU Throughput Curve",
            "type": "curve",
            "xLabel": "Concurrent Requests",
            "yLabel": "Tokens / Second",
            "series": [
              {
                "label": "Continuous Batching + Paged KV",
                "color": "#34D399",
                "points": [
                  [
                    5,
                    12
                  ],
                  [
                    25,
                    42
                  ],
                  [
                    50,
                    70
                  ],
                  [
                    75,
                    88
                  ],
                  [
                    100,
                    96
                  ]
                ]
              },
              {
                "label": "Static Padding Batch",
                "color": "#F87171",
                "points": [
                  [
                    5,
                    10
                  ],
                  [
                    25,
                    22
                  ],
                  [
                    50,
                    28
                  ],
                  [
                    75,
                    29
                  ],
                  [
                    100,
                    27
                  ]
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why does continuous batching dramatically improve LLM serving throughput over static batching?",
        "options": [
          "It drops attention heads",
          "Finished requests leave the batch immediately and new requests join at the next decode step without waiting",
          "It skips prefill"
        ],
        "answer": 1,
        "explanation": "Iteration-level scheduling eliminates GPU bubbles caused by varying generation lengths."
      }
    },
    {
      "id": "ai-34",
      "unit": "RAG, Fine-Tuning & MLOps",
      "title": "Production MLOps: Drift, Guardrails & Shadow Deploys",
      "duration": "15 min",
      "intro": "Models begin decaying the day they ship as real-world data shifts; resilient MLOps closes the feedback loop safely.",
      "sections": [
        {
          "heading": "Data Drift, Feature Stores & Canary Rollouts",
          "body": "Track Population Stability Index (PSI) and embedding centroid shifts in production traffic to detect upstream schema changes or seasonal drift before business KPIs drop. Use shadow deployments to run new models asynchronously alongside production traffic before promoting to live users.",
          "points": [
            {
              "label": "Online vs Offline Parity",
              "desc": "Serve identical feature transformations from a versioned feature store to stop training-serving skew."
            },
            {
              "label": "Canary & Rollback",
              "desc": "Route 5% traffic first with automated rollback on p99 latency or error spikes."
            },
            {
              "label": "Data Flywheel",
              "desc": "Log explicit thumbs/edits and failures into weekly curated golden evaluation datasets."
            }
          ],
          "codeTitle": "psi_drift.py",
          "codeLang": "python",
          "code": "import math\n\ndef psi(expected_pcts, actual_pcts, eps=1e-6):\n    return sum(\n        (max(a, eps) - max(e, eps)) * math.log(max(a, eps) / max(e, eps))\n        for e, a in zip(expected_pcts, actual_pcts)\n    )",
          "note": "PSI > 0.25 signals significant population drift requiring investigation into upstream pipelines or model retraining."
        }
      ],
      "quiz": {
        "question": "What is the primary purpose of a shadow deployment for a new ML model?",
        "options": [
          "Hide UI themes",
          "Mirror live production inputs to the new model to observe latency, crashes, and output distribution without affecting real users",
          "Compress logs"
        ],
        "answer": 1,
        "explanation": "Shadowing de-risks real-world behavior, memory spikes, and edge inputs safely before customer exposure."
      }
    }
  ]
};
