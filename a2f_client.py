import grpc
import struct
# import audio2face_pb2
# import audio2face_pb2_grpc
import numpy as np

# Note: In a real environment, you must compile the proto files provided by NVIDIA 
# and import the generated classes. For this example, we mock the stub interaction 
# or assume the generated files exist in a 'protos' module.

class Audio2FaceClient:
    def __init__(self, url="localhost:50051"):
        self.url = url
        self.channel = grpc.insecure_channel(url)
        # self.stub = audio2face_pb2_grpc.Audio2FaceStub(self.channel)
        print(f"A2F Client initialized at {url}")

    def push_audio(self, audio_data, samplerate=16000):
        """
        Sends audio data to A2F and returns blendshapes.
        This is a placeholder. Real implementation requires the specific A2F protobuf messages.
        
        audio_data: Numpy array of audio samples (float32)
        """
        # Create request
        # request = audio2face_pb2.PushAudioRequest()
        # request.audio_data = audio_data.tobytes()
        # request.samplerate = samplerate
        
        # Call RPC
        # response = self.stub.PushAudio(request)
        
        # Parse response to JSON/Dict
        # return response.blendshapes
        
        # MOCK RETURN FOR NOW
        return self._mock_blendshapes()

    def _mock_blendshapes(self):
        # Return a dictionary of 52 ARKit blendshapes with random small values
        names = [
            "eyeBlinkLeft", "eyeLookDownLeft", "eyeLookInLeft", "eyeLookOutLeft", "eyeLookUpLeft",
            "eyeSquintLeft", "eyeWideLeft", "eyeBlinkRight", "eyeLookDownRight", "eyeLookInRight",
            "eyeLookOutRight", "eyeLookUpRight", "eyeSquintRight", "eyeWideRight", "jawForward",
            "jawLeft", "jawRight", "jawOpen", "mouthClose", "mouthFunnel", "mouthPucker", "mouthLeft",
            "mouthRight", "mouthSmileLeft", "mouthSmileRight", "mouthFrownLeft", "mouthFrownRight",
            "mouthDimpleLeft", "mouthDimpleRight", "mouthStretchLeft", "mouthStretchRight", "mouthRollLower",
            "mouthRollUpper", "mouthShrugLower", "mouthShrugUpper", "mouthPressLeft", "mouthPressRight",
            "mouthLowerDownLeft", "mouthLowerDownRight", "mouthUpperUpLeft", "mouthUpperUpRight",
            "browDownLeft", "browDownRight", "browInnerUp", "browOuterUpLeft", "browOuterUpRight",
            "cheekPuff", "cheekSquintLeft", "cheekSquintRight", "noseSneerLeft", "noseSneerRight",
            "tongueOut"
        ]
        return {name: float(np.random.random() * 0.3) for name in names}
