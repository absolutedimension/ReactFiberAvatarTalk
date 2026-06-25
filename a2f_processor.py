
# a2f_processor.py
import logging
import asyncio
import numpy as np

from pipecat.processors.frame_processor import FrameProcessor, FrameDirection
from pipecat.frames.frames import (
    AudioRawFrame,
    Frame,
    TransportMessageFrame
)

logger = logging.getLogger(__name__)

class A2FProcessor(FrameProcessor):
    def __init__(self, a2f_client):
        super().__init__()
        self.a2f_client = a2f_client

    async def process_frame(self, frame: Frame, direction: FrameDirection):
        await super().process_frame(frame, direction)

        if isinstance(frame, AudioRawFrame):
            # Intercept Output Audio (from Agent to User)
            # Send to A2F
            try:
                # Convert bytes to numpy float32 if needed, or pass bytes directly if client handles it
                # Assuming client assumes standard PCM 16-bit 16kHz or 24kHz.
                # Pipecat AudioRawFrame usually has .audio (bytes), .sample_rate, .num_channels
                
                # Convert bytes (int16) to float32 numpy array for A2F Client (as used in previous agent.py)
                audio_data = np.frombuffer(frame.audio, dtype=np.int16).astype(np.float32) / 32768.0
                
                # Push execution to threadpool to avoid blocking async loop? 
                # Or just await if a2f_client is async. Current mock is sync.
                # For robust code, we should wrap sync calls.
                blendshapes = await asyncio.to_thread(
                    self.a2f_client.push_audio, 
                    audio_data, 
                    frame.sample_rate
                )
                
                if blendshapes:
                    # Create a TransportMessageFrame to send data to the client (LiveKit)
                    # The LiveKitTransport handles TransportMessageFrame by publishing to data channel (reliable=False usually default or configurable)
                    msg_frame = TransportMessageFrame(
                        message={"type": "blendshapes", "data": blendshapes},
                        # reliable=False # Not all transports support this flag yet in generic msg, handled by transport config
                    )
                    await self.push_frame(msg_frame, direction)
                    
            except Exception as e:
                logger.error(f"Error processing audio for A2F: {e}")

        # Pass the original frame through
        await self.push_frame(frame, direction)
