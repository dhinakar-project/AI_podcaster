import { GeneratePodcastProps } from "@/types";
import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader } from "lucide-react";
import { useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { v4 as uuidv4 } from "uuid";
import { useToast } from "@/components/ui/use-toast";
import { useUploadFiles } from "@xixixao/uploadstuff/react";

const useGeneratePodcast = ({
                              setAudio,
                              voiceType,
                              voicePrompt,
                              setAudioStorageId,
                            }: GeneratePodcastProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const { startUpload } = useUploadFiles(generateUploadUrl);

  const getPodcastAudio = useAction(api.openai.generateAudioAction);
  const getAudioUrl = useMutation(api.podcast.getUrl);

  const generatePodcast = async () => {
    if (!voiceType) {
      toast({ title: "Please provide a voice type to generate a podcast" });
      return;
    }

    if (!voicePrompt) {
      toast({ title: "Please provide a voice prompt to generate a podcast" });
      return;
    }

    setIsGenerating(true);
    setAudio("");

    try {
      const response = await getPodcastAudio({
        voice: voiceType,
        input: voicePrompt,
      });

      console.log("Audio response:", response);

      const blob = new Blob([response], { type: "audio/mpeg" });
      const fileName = `podcast-${uuidv4()}.mp3`;
      const file = new File([blob], fileName, { type: "audio/mpeg" });

      const uploaded = await startUpload([file]);
      console.log("Upload result:", uploaded);

      const storageId = (uploaded?.[0]?.response as any)?.storageId;
      if (!storageId) throw new Error("Storage ID not found from upload response");

      console.log("Storage ID:", storageId);
      setAudioStorageId(storageId);

      const audioUrl = await getAudioUrl({ storageId });
      console.log("Audio URL:", audioUrl);

      if (!audioUrl) throw new Error("Failed to retrieve audio URL");

      setAudio(audioUrl);
      toast({ title: "Podcast generated successfully" });
    } catch (error: any) {
      console.error("Error generating podcast:", error);
      toast({
        title: "Error creating a podcast",
        description: error?.message ?? "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return { isGenerating, generatePodcast };
};

const GeneratePodcast = (props: GeneratePodcastProps) => {
  const { isGenerating, generatePodcast } = useGeneratePodcast(props);
  const [localVoicePrompt, setLocalVoicePrompt] = useState(props.voicePrompt);

  useEffect(() => {
    setLocalVoicePrompt(props.voicePrompt);
  }, [props.voicePrompt]);

  const handleVoicePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setLocalVoicePrompt(newValue);
    props.setVoicePrompt(newValue);
    props.setFormValue?.("voicePrompt", newValue);
  };

  return (
      <div>
        <div className="flex flex-col gap-2.5">
          <Label className="text-16 font-bold text-white-1">
            AI Prompt to generate Podcast
          </Label>
          <Textarea
              className="input-class font-light focus-visible:ring-offset-orange-1"
              placeholder="Provide text to generate audio"
              rows={5}
              value={localVoicePrompt}
              onChange={handleVoicePromptChange}
          />
        </div>
        <div className="mt-5 w-full max-w-[200px]">
          <Button
              type="submit"
              className="text-16 bg-orange-1 py-4 font-bold text-white-1"
              onClick={generatePodcast}
          >
            {isGenerating ? (
                <>
                  Generating
                  <Loader size={20} className="animate-spin ml-2" />
                </>
            ) : (
                "Generate"
            )}
          </Button>
        </div>
        {props.audio && (
            <audio
                controls
                src={props.audio}
                autoPlay
                className="mt-5"
                onLoadedMetadata={(e) =>
                    props.setAudioDuration(e.currentTarget.duration)
                }
            />
        )}
      </div>
  );
};

export default GeneratePodcast;
