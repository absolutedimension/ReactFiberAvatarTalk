
# agent.py
# Pipecat Agent implementation for LiveKit + Gemini + NVIDIA A2F

import asyncio
import logging
import os
import sys

from dotenv import load_dotenv
from livekit.agents import AutoSubscribe, JobContext, JobProcess, WorkerOptions, cli, tts

from pipecat.frames.frames import EndFrame
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.runner import PipelineRunner
from pipecat.pipeline.task import PipelineTask
from pipecat.processors.aggregators.llm_response import (
    LLMUserResponseAggregator,
)
from pipecat.services.google import GoogleLLMService
from pipecat.transports.services.livekit import LiveKitParams, LiveKitTransport

# Custom Processor
from a2f_processor import A2FProcessor
from a2f_client import Audio2FaceClient

load_dotenv()
logger = logging.getLogger("pipecat-agent")

async def entrypoint(ctx: JobContext):
    
    # 1. Initialize A2F Client (for Lip Sync)
    # Ensure NVIDIA A2F is running on localhost:50051 or configured URL
    if sys.platform == "darwin":
        # On Mac local testing, we might be mocking it.
        logger.info("Initializing A2F Client (Mock or Real)")
    
    a2f_client = Audio2FaceClient(url="localhost:50051") 
    a2f_processor = A2FProcessor(a2f_client)  # Our custom processor

    # 2. Configure LiveKit Transport
    # This handles WebRTC audio input/output and Data Channels
    transport = LiveKitTransport(
        ctx,
        LiveKitParams(
            audio_in_enabled=True,
            audio_out_enabled=True,
        ),
    )

    # 3. Configure Gemini Service (Multimodal Live)
    # Using the new Google Multimodal Live API via Pipecat
    # This handles STT -> LLM -> TTS all in one low-latency websocket
    llm = GoogleLLMService(
        model="models/gemini-2.0-flash-exp", # Or "gemini-2.0-flash-exp" depending on library version
        api_key=os.getenv("GOOGLE_API_KEY"),
        # start_stage=GoogleLLMService.InputStage.AUDIO, # Deprecated in some versions? Default is usually correct for Multimodal
    )

    # 4. Define the Pipeline
    # Flow: 
    #   Transport User Audio 
    #   -> Gemini (Processing) 
    #   -> Gemini Audio Output 
    #   -> A2F Processor (Intercept Audio -> Send Blendshapes)
    #   -> Transport Audio Output (to User)
    
    pipeline = Pipeline(
        [
            transport.input(),   # Mic input from LiveKit
            llm,                 # Gemini processes audio -> emits audio response
            a2f_processor,       # Intercepts response audio -> generates blendshapes
            transport.output(),  # Sends audio + blendshapes back to LiveKit
        ]
    )

    # 5. Create Task
    task = PipelineTask(
        pipeline, 
        params=PipelineTask.Params(
            allow_interruptions=True, 
            enable_metrics=True
        )
    )

    # 6. Run
    runner = PipelineRunner()
    
    logger.info("Starting Pipecat Pipeline...")
    
    await runner.run(task)

if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
