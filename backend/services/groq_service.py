import os
import json
import logging
from typing import Dict, Any, List
from groq import Groq

logger = logging.getLogger(__name__)

# Ordered list of models to try — if one is decommissioned, the next is used.
ANALYSIS_MODELS = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
    "mistral-saba-24b",
    "qwen-qwq-32b",
]


class GroqService:
    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY environment variable is not set")
        self.client = Groq(api_key=api_key)

    async def transcribe_audio(self, file_path: str) -> Dict[str, Any]:
        """
        Transcribes the audio file using Groq Whisper API with segment timestamps.
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Audio file not found at {file_path}")

        filename = os.path.basename(file_path)

        try:
            with open(file_path, "rb") as file:
                response = self.client.audio.transcriptions.create(
                    file=(filename, file.read()),
                    model="whisper-large-v3",
                    response_format="verbose_json"
                )

            # Safeguard parsing
            if hasattr(response, "model_dump"):
                data = response.model_dump()
            elif hasattr(response, "dict"):
                data = response.dict()
            elif isinstance(response, dict):
                data = response
            else:
                data = dict(response)

            text = data.get("text", "")
            segments_raw = data.get("segments", [])

            segments = []
            for seg in segments_raw:
                if isinstance(seg, dict):
                    start = seg.get("start", 0.0)
                    end = seg.get("end", 0.0)
                    seg_text = seg.get("text", "")
                else:
                    start = getattr(seg, "start", 0.0)
                    end = getattr(seg, "end", 0.0)
                    seg_text = getattr(seg, "text", "")

                segments.append({
                    "start": round(float(start), 2),
                    "end": round(float(end), 2),
                    "text": str(seg_text).strip()
                })

            return {
                "text": text,
                "segments": segments
            }
        except Exception as e:
            logger.error(f"Error during audio transcription: {str(e)}")
            raise e

    async def analyze_transcript(self, transcript_text: str) -> Dict[str, Any]:
        """
        Analyzes the transcript using a Groq LLM with automatic model fallback.
        Extracts summary, sentiment, keywords, and insights.
        """
        if not transcript_text.strip():
            return {
                "summary": "No transcript available for analysis.",
                "sentiment": "Neutral",
                "keywords": [],
                "insights": ["The audio recording was empty or could not be transcribed."]
            }

        system_prompt = (
            "You are a professional business call analysis assistant. Your job is to analyze the provided transcription "
            "of a phone call/meeting and extract key analytics.\n\n"
            "You MUST return a valid JSON object matching the following structure exactly:\n"
            "{\n"
            "  \"summary\": \"A short, professional paragraph summarizing the conversation (2-4 sentences).\",\n"
            "  \"sentiment\": \"Positive\" | \"Neutral\" | \"Negative\",\n"
            "  \"keywords\": [\"keyword1\", \"keyword2\", \"keyword3\", ...],\n"
            "  \"insights\": [\"Actionable insight or key takeaway 1\", \"Actionable insight or key takeaway 2\", ...]\n"
            "}\n\n"
            "Rules:\n"
            "- 'sentiment' must be strictly one of these three exact strings: 'Positive', 'Neutral', or 'Negative'.\n"
            "- 'keywords' should list 3 to 7 highly relevant terms (such as products, topics, pricing, mood, features discussed).\n"
            "- 'insights' should list 2 to 5 actionable bullet points or key decisions from the conversation.\n"
            "- Do not include any conversation, markdown code block backticks (like ```json), or notes before/after the JSON content. "
            "Return only the raw JSON."
        )

        user_content = f"Please analyze this call transcript:\n\n{transcript_text}"

        # Try each model in the fallback chain
        last_error = None
        for model_name in ANALYSIS_MODELS:
            try:
                logger.info(f"Attempting analysis with model: {model_name}")
                completion = self.client.chat.completions.create(
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_content}
                    ],
                    model=model_name,
                    response_format={"type": "json_object"},
                    temperature=0.3,
                    max_tokens=1200,
                )
                response_content = completion.choices[0].message.content
                analysis_result = json.loads(response_content)
                logger.info(f"Analysis succeeded with model: {model_name}")

                # Validate and return
                validated_result = {
                    "summary": str(analysis_result.get("summary", "No summary generated.")),
                    "sentiment": str(analysis_result.get("sentiment", "Neutral")).capitalize(),
                    "keywords": list(analysis_result.get("keywords", [])),
                    "insights": list(analysis_result.get("insights", []))
                }

                if validated_result["sentiment"] not in ["Positive", "Neutral", "Negative"]:
                    validated_result["sentiment"] = "Neutral"

                return validated_result

            except Exception as e:
                last_error = e
                logger.warning(f"Model '{model_name}' failed: {str(e)}. Trying next model...")
                continue

        # All models failed — use smart heuristic fallback
        logger.error(f"All LLM models failed. Last error: {str(last_error)}. Using heuristic fallback.")
        return self._heuristic_fallback(transcript_text)

    def _heuristic_fallback(self, transcript_text: str) -> Dict[str, Any]:
        """
        Generates a best-effort analysis using basic NLP heuristics
        when all LLM models are unavailable.
        """
        sentences = [s.strip() for s in transcript_text.replace('!', '.').replace('?', '.').split('.') if s.strip()]

        # Summary: first 2-3 meaningful sentences
        summary_sentences = sentences[:3] if len(sentences) >= 3 else sentences
        fallback_summary = ". ".join(summary_sentences) + "." if summary_sentences else "Unable to generate summary."

        # Sentiment detection
        lower_text = transcript_text.lower()
        positive_words = ["great", "excellent", "happy", "satisfied", "thank", "good", "wonderful", "appreciate", "resolved", "perfect"]
        negative_words = ["bad", "unhappy", "problem", "issue", "complaint", "frustrated", "angry", "terrible", "worst", "disappointing"]

        pos_count = sum(1 for word in positive_words if word in lower_text)
        neg_count = sum(1 for word in negative_words if word in lower_text)

        if pos_count > neg_count:
            fallback_sentiment = "Positive"
        elif neg_count > pos_count:
            fallback_sentiment = "Negative"
        else:
            fallback_sentiment = "Neutral"

        # Keyword extraction — filter stop words and short words
        stop_words = {
            "about", "after", "again", "being", "below", "between", "could",
            "doing", "during", "every", "from", "further", "going", "having",
            "itself", "just", "might", "more", "most", "much", "only", "other",
            "over", "really", "right", "same", "should", "since", "some", "still",
            "such", "than", "that", "their", "them", "then", "there", "these",
            "they", "this", "those", "through", "under", "until", "very", "want",
            "were", "what", "when", "where", "which", "while", "will", "with",
            "would", "your", "have", "like", "know", "think", "well", "yeah",
            "okay", "also", "been", "here", "into", "make", "need", "call",
        }
        words = [w.strip('.,!?:;"\'()[]{}').lower() for w in transcript_text.split() if len(w) > 4]
        words = [w for w in words if w and w not in stop_words]
        freq = {}
        for w in words:
            freq[w] = freq.get(w, 0) + 1
        sorted_keywords = sorted(freq.items(), key=lambda kv: kv[1], reverse=True)
        fallback_keywords = [kw for kw, _ in sorted_keywords[:6]]

        # Generate meaningful insights based on transcript content
        word_count = len(transcript_text.split())
        insights = []

        if word_count > 200:
            insights.append(f"This was a detailed conversation with approximately {word_count} words exchanged.")
        else:
            insights.append(f"This was a brief conversation with approximately {word_count} words exchanged.")

        if fallback_sentiment == "Positive":
            insights.append("The overall tone of the conversation was positive, suggesting a satisfactory interaction.")
        elif fallback_sentiment == "Negative":
            insights.append("The conversation had a negative tone. Consider following up to address unresolved concerns.")
        else:
            insights.append("The conversation maintained a neutral tone throughout.")

        if len(sentences) > 5:
            insights.append(f"The discussion covered multiple topics across {len(sentences)} distinct points.")

        if fallback_keywords:
            insights.append(f"Key topics discussed include: {', '.join(fallback_keywords[:4])}.")

        return {
            "summary": fallback_summary,
            "sentiment": fallback_sentiment,
            "keywords": fallback_keywords,
            "insights": insights,
        }
