import { Button, Card, Flex, Spinner, Stack, Text } from "@sanity/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { set, useClient } from "sanity";

// 영상 입력칸: 영상을 올리고 Poster가 비어 있으면 첫 장면을 캡처해 Poster에 자동으로 넣음
// (직접 올린 Poster가 있으면 건드리지 않음. 아래 버튼으로 언제든 다시 만들 수 있음)

// "file-<id>-mp4" → https://cdn.sanity.io/files/<project>/<dataset>/<id>.mp4
function fileUrl(ref, { projectId, dataset }) {
  const [, id, ext] = ref.match(/^file-(.+)-(\w+)$/) ?? [];
  return id ? `https://cdn.sanity.io/files/${projectId}/${dataset}/${id}.${ext}` : null;
}

// 영상의 첫 장면을 JPEG로
function captureFirstFrame(url) {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const fail = () => reject(new Error("영상을 불러오지 못했어요"));
    video.onerror = fail;
    // 일부 브라우저는 seek를 해야 첫 프레임을 그려줌
    video.onloadeddata = () => {
      video.currentTime = 0.001;
    };
    video.onseeked = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d").drawImage(video, 0, 0);
      canvas.toBlob((blob) => (blob ? resolve(blob) : fail()), "image/jpeg", 0.9);
      video.removeAttribute("src");
      video.load();
    };
    video.src = url;
  });
}

export function VideoInput(props) {
  const { value, onChange, renderDefault } = props;
  const client = useClient({ apiVersion: "2025-01-01" });
  const [status, setStatus] = useState("idle"); // idle | working | error
  const [error, setError] = useState(null);
  const handled = useRef(null); // 이미 자동 생성을 시도한 영상 (반복 방지)

  const fileRef = value?.file?.asset?._ref;
  const hasPoster = Boolean(value?.poster?.asset?._ref);

  const generate = useCallback(async () => {
    const url = fileRef && fileUrl(fileRef, client.config());
    if (!url) return;
    setStatus("working");
    setError(null);
    try {
      const blob = await captureFirstFrame(url);
      const name = fileRef.replace(/^file-/, "").replace(/-\w+$/, "");
      const asset = await client.assets.upload("image", blob, { filename: `${name}-poster.jpg` });
      onChange(set({ _type: "image", asset: { _type: "reference", _ref: asset._id } }, ["poster"]));
      setStatus("idle");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }, [client, fileRef, onChange]);

  useEffect(() => {
    if (!fileRef || hasPoster || handled.current === fileRef) return;
    handled.current = fileRef;
    generate();
  }, [fileRef, hasPoster, generate]);

  return (
    <Stack space={3}>
      {renderDefault(props)}
      {fileRef && (
        <Card padding={3} radius={2} tone={status === "error" ? "critical" : "transparent"} border>
          <Flex align="center" gap={3}>
            {status === "working" ? (
              <>
                <Spinner muted />
                <Text size={1} muted>
                  첫 장면으로 포스터 만드는 중…
                </Text>
              </>
            ) : (
              <>
                <Text size={1} muted style={{ flex: 1 }}>
                  {status === "error"
                    ? `포스터 자동 생성 실패: ${error}`
                    : "Poster가 비어 있으면 영상 첫 장면으로 자동 생성돼요."}
                </Text>
                <Button
                  mode="ghost"
                  fontSize={1}
                  padding={2}
                  text={hasPoster ? "첫 장면으로 다시 만들기" : "포스터 만들기"}
                  onClick={generate}
                />
              </>
            )}
          </Flex>
        </Card>
      )}
    </Stack>
  );
}
