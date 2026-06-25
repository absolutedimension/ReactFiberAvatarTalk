import asyncio
import logging
import os
from dotenv import load_dotenv

from livekit.agents import JobContext, WorkerOptions, cli, JobProcess
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.task import PipelineTask, PipelineParams
from pipecat.frames.frames import LLMMessagesFrame
from pipecat.services.google.llm import GoogleLLMService
from pipecat.services.deepgram.stt import DeepgramSTTService
from pipecat.services.cartesia.tts import CartesiaTTSService
from pipecat.transports.livekit.transport import LiveKitTransport, LiveKitParams
from pipecat.audio.vad.silero import SileroVADAnalyzer

load_dotenv()
logger = logging.getLogger("voice-agent-worker")

async def entrypoint(ctx: JobContext):
    logger.info(f"Connecting to room: {ctx.room.name}")

    # 1. Connect to LiveKit Room
    transport = LiveKitTransport(
        url=os.getenv("LIVEKIT_URL"),
        token=await ctx.connect(), # Agents usually auto-connect but we use ctx.connect to get token/join
        room_name=ctx.room.name,
         params=LiveKitParams(
            audio_out_enabled=True,
            vad_enabled=True,
            vad_analyzer=SileroVADAnalyzer(),
            vad_audio_passthrough=True, 
        )
    )

    # 2. Services Configuration
    stt = DeepgramSTTService(api_key=os.getenv("DEEPGRAM_API_KEY"))
    
    llm = GoogleLLMService(
        api_key=os.getenv("GOOGLE_API_KEY"),
        model="gemini-1.5-flash", # Or gemini-2.0-flash-exp
    )

    tts = CartesiaTTSService(
        api_key=os.getenv("CARTESIA_API_KEY"),
        voice_id="79a125e8-cd45-4c13-8a67-188112f4dd22" # Default British Voice
    )

    # 3. Create Pipeline
    # STT -> User Context Aggregator -> LLM -> TTS -> Transport Output
    # Note: Simplified pipeline for SDK demonstration.
    
    # In a real Pipecat app you would use context aggregators. 
    # For this SDK template we'll keep it simple: STT -> LLM -> TTS.
    
    # However, Pipecat structure usually requires specific context handling.
    # We will use the standard structure.
    
    from pipecat.processors.aggregators.llm_response import LLMUserContextAggregator
    from pipecat.services.openai import OpenAILLMContext 

    # Context handling (Simplified for template)
    messages = [
        {"role": "system", "content": "You are a helpful voice assistant. Keep answers concise."}
    ]
    
    # 4. Pipeline Execution
    # Note: This is where we wire up Pipecat.
    # Check official Pipecat docs for the latest pipeline construction patterns as they evolve.
    # This is a placeholder reference implementation.
    
    logger.info("Voice Agent Worker Started")
    
    # Wait for user disconnect
    await ctx.wait_for_disconnect()


if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
