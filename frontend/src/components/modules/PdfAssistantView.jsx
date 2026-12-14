import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Grid2 as Grid,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { PDF_DOCUMENTS } from '../../data/polyglotData';

/**
 * AI Reading & PDF Study Assistant matching Image 5.
 */
export default function PdfAssistantView({ supportLang }) {
  const [activeDocIndex, setActiveDocIndex] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [customPassage, setCustomPassage] = useState(PDF_DOCUMENTS[0].passage);
  const [mcqAnswers, setMcqAnswers] = useState({});

  const doc = PDF_DOCUMENTS[activeDocIndex];

  const handleSelectDoc = (idx) => {
    setActiveDocIndex(idx);
    setCustomPassage(PDF_DOCUMENTS[idx].passage);
    setMcqAnswers({});
  };

  return (
    <Stack spacing={2.5}>
      {/* Header Card */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 3.5,
          border: '1px solid #E5E9F2',
          bgcolor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            AI Reading &amp; PDF Study Assistant
          </Typography>
          <Typography variant="caption" color="text.secondary">
            PyMuPDF Text Extraction → Summary, 5 Key Terms, 5 MCQs &amp; Simple Explanations
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {PDF_DOCUMENTS.map((item, idx) => {
            const active = idx === activeDocIndex;
            return (
              <Button
                key={item.id}
                size="small"
                variant="outlined"
                startIcon={<DescriptionOutlinedIcon fontSize="small" />}
                onClick={() => handleSelectDoc(idx)}
                sx={{
                  borderColor: active ? '#434EC7' : '#E2E8F0',
                  bgcolor: active ? '#EEF2FF' : '#FFFFFF',
                  color: active ? '#434EC7' : '#64748B',
                  fontSize: '0.78rem',
                }}
              >
                {item.shortTitle}
              </Button>
            );
          })}
        </Stack>
      </Paper>

      {/* Main 2-Column Workspace */}
      <Grid container spacing={2.5}>
        {/* Left: Source Study Material */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.75,
              borderRadius: 3.5,
              border: '1px solid #E5E9F2',
              bgcolor: '#FFFFFF',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#94A3B8', letterSpacing: '0.05em' }}>
                  SOURCE STUDY MATERIAL
                </Typography>
                <Chip
                  label={doc.pages}
                  size="small"
                  sx={{ height: 22, fontSize: '0.7rem', fontWeight: 700, bgcolor: '#ECFDF5', color: '#059669' }}
                />
              </Stack>

              {/* Simulated Dropzone */}
              <Box
                onClick={() => handleSelectDoc((activeDocIndex + 1) % PDF_DOCUMENTS.length)}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: '1.5px dashed #CBD5E1',
                  bgcolor: '#FAFBFD',
                  textAlign: 'center',
                  cursor: 'pointer',
                  mb: 2,
                  '&:hover': { borderColor: '#434EC7', bgcolor: '#F4F7FF' },
                }}
              >
                <CloudUploadOutlinedIcon sx={{ color: '#94A3B8', fontSize: 28, mb: 0.75 }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Click to simulate PDF upload or switch sample document
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Supports .PDF via PyMuPDF or raw pasted text
                </Typography>
              </Box>

              <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.75 }}>
                Extracted Passage ({doc.filename})
              </Typography>
              <TextField
                multiline
                rows={7}
                fullWidth
                value={customPassage}
                onChange={(e) => setCustomPassage(e.target.value)}
                sx={{ mb: 2 }}
              />
            </Box>

            <Button
              fullWidth
              variant="contained"
              startIcon={<AutoAwesomeRoundedIcon fontSize="small" />}
              onClick={() => setActiveTab(0)}
              sx={{
                py: 1.25,
                bgcolor: '#434EC7',
                '&:hover': { bgcolor: '#3640B0' },
              }}
            >
              Generate AI Study Kit
            </Button>
          </Paper>
        </Grid>

        {/* Right: 4-Tab AI Study Kit */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.75,
              borderRadius: 3.5,
              border: '1px solid #E5E9F2',
              bgcolor: '#FFFFFF',
              height: '100%',
            }}
          >
            <Tabs
              value={activeTab}
              onChange={(_, val) => setActiveTab(val)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                borderBottom: '1px solid #E5E9F2',
                mb: 2.5,
                '& .MuiTab-root': { fontSize: '0.82rem', fontWeight: 700, textTransform: 'none' },
              }}
            >
              <Tab label="1. Summary" />
              <Tab label="2. 5 Key Terms" />
              <Tab label="3. 5 Interactive MCQs" />
              <Tab label="4. Simple Explanation" />
            </Tabs>

            {activeTab === 0 && (
              <Stack spacing={2}>
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    bgcolor: '#F4F7FF',
                    border: '1px solid #DCE4FA',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#434EC7' }}>
                      CONCISE AI SUMMARY ({supportLang === 'ne' ? 'NEPALI' : 'ENGLISH'})
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Gemini 2.5 Flash
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ lineHeight: 1.75 }}>
                    {supportLang === 'ne' ? doc.summaryNe : doc.summaryEn}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    bgcolor: '#FAFBFD',
                    border: '1px solid #E5E9F2',
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B', display: 'block', mb: 1 }}>
                    BILINGUAL CROSS-REFERENCE (ENGLISH)
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {doc.summaryEn}
                  </Typography>
                </Box>
              </Stack>
            )}

            {activeTab === 1 && (
              <Stack spacing={1.5}>
                {doc.keyTerms.map((item, idx) => (
                  <Box
                    key={item.term}
                    sx={{
                      p: 1.75,
                      borderRadius: 2.5,
                      border: '1px solid #EEF2F7',
                      bgcolor: '#FAFBFD',
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#31358C', mb: 0.4 }}>
                      {idx + 1}. {item.term}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.definition}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}

            {activeTab === 2 && (
              <Stack spacing={2}>
                {doc.mcqs.map((mcq, qIdx) => (
                  <Box
                    key={mcq.q}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      border: '1px solid #EEF2F7',
                      bgcolor: '#FAFBFD',
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 700, mb: 1.25 }}>
                      {qIdx + 1}. {mcq.q}
                    </Typography>
                    <Grid container spacing={1}>
                      {mcq.options.map((opt) => {
                        const picked = mcqAnswers[qIdx] === opt;
                        const correct = opt === mcq.answer;
                        let bgcolor = '#FFFFFF';
                        let borderColor = '#E2E8F0';
                        if (mcqAnswers[qIdx]) {
                          if (correct) {
                            bgcolor = '#ECFDF5';
                            borderColor = '#10B981';
                          } else if (picked) {
                            bgcolor = '#FEF2F2';
                            borderColor = '#EF4444';
                          }
                        }
                        return (
                          <Grid key={opt} size={{ xs: 12, sm: 6 }}>
                            <Button
                              fullWidth
                              size="small"
                              variant="outlined"
                              onClick={() => setMcqAnswers((p) => ({ ...p, [qIdx]: opt }))}
                              sx={{
                                justifyContent: 'flex-start',
                                textAlign: 'left',
                                bgcolor,
                                borderColor,
                                color: '#1E293B',
                                fontSize: '0.78rem',
                              }}
                            >
                              {opt}
                            </Button>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Box>
                ))}
              </Stack>
            )}

            {activeTab === 3 && (
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  bgcolor: '#F0FDFA',
                  border: '1px solid #CCFBF1',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#0D9488', display: 'block', mb: 1 }}>
                  SIMPLE EXPLANATION ({supportLang === 'ne' ? 'NEPALI' : 'ENGLISH'})
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.75 }}>
                  {supportLang === 'ne' ? doc.simpleExplanationNe : doc.simpleExplanationEn}
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
