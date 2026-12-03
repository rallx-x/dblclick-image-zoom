# 크롬 웹 스토어 등록할 때 칸마다 넣을 내용

개발자 대시보드에서 칸을 채울 때 그대로 복사해서 붙여 넣으면 돼요.

---

## 1. 패키지 (Package)

- 올릴 파일: `dblclick-zoom-store-upload.zip`
- 이 zip 안에는 확장 프로그램 파일만 들어 있어요. (manifest.json, content.js, icons)

---

## 2. 스토어 등록정보 (Store listing)

### 설명 (Description)

```
이미지를 더블클릭하면 그 자리에서 크게 볼 수 있어요.
브라우저 배율(Ctrl+휠)을 건드리지 않아서, 다 보고 나서 100%로 되돌릴 필요가 없어요.

■ 사용법
• 더블클릭: 누른 부분을 중심으로 2.5배 확대
• 휠 또는 ↑/↓: 더 확대하거나 축소 (최대 20배)
• 끌기: 손 모양 커서로 상하좌우 이동
• 다시 더블클릭 또는 ESC: 원래대로

■ 사이트별 동작
• X(트위터)·Bluesky·Tumblr: 이미지를 눌러 사진 보기 화면을 연 뒤 더블클릭
  - 확대 중에는 ←/→ 를 눌러도 사진이 넘어가지 않아요.
  - X 이미지는 원본 화질로 불러와요.
• 그 밖의 사이트: 이미지를 바로 더블클릭
• Instagram: 더블클릭이 '좋아요'라서 지금은 작동하지 않아요.

■ 개인정보
어떤 정보도 모으거나 보내지 않아요. 권한도 요청하지 않아요.

■ 버그 제보
https://github.com/rallx-x/dblclick-image-zoom/issues

────────────

Double-click any image to zoom in place — without changing the page zoom.
• Double-click: zoom 2.5× around the point you clicked
• Wheel or ↑/↓: zoom in/out (up to 20×)
• Drag: pan
• Double-click again or Esc: back to normal
Works inside the photo viewer on X (Twitter), Bluesky and Tumblr. No data collected, no permissions.
```

### 카테고리 (Category)
`도구 (Tools)` 또는 `접근성 (Accessibility)`

### 언어 (Language)
`한국어`

### 이미지
| 칸 | 파일 |
|---|---|
| 스토어 아이콘 (128×128) | `icon128.png` |
| 스크린샷 (1280×800) | 모든 언어 공통: `screenshot_all_1280x800.png` / 언어별: `screenshot_1280x800.png`(한국어), `screenshot_en_…`, `screenshot_ja_…`, `screenshot_zh_CN_…`, `screenshot_zh_TW_…` |
| 작은 프로모션 타일 (440×280) | `small_promo_440x280.png` |

> 스크린샷은 최대 5장까지 넣을 수 있어요.
> 실제 사이트에서 확대한 화면을 1280×800으로 찍어서 더 넣으면 좋아요. (다른 사람의 그림은 피하고, 직접 그린 그림을 쓰는 게 안전해요)

### 홈페이지 URL / 지원 URL
```
https://github.com/rallx-x/dblclick-image-zoom
```
```
https://github.com/rallx-x/dblclick-image-zoom/issues
```

---

## 3. 개인정보 보호 관행 (Privacy practices)

### 단일 목적 (Single purpose)
```
Lets users double-click an image on a web page to zoom into it in place, pan it by dragging, and return it to its normal size.
```

### 호스트 권한 사용 이유 (Host permission justification)
> `<all_urls>`에서 콘텐츠 스크립트가 돌아가서 이 칸을 채우라고 할 거예요.
```
The content script must run on all sites because users can double-click an image on any web page to zoom it. The script only reacts to the user's own double-click on an image, shows that image larger on top of the page, and does nothing else. It reads no page text, stores nothing, and sends nothing anywhere.
```

### 원격 코드 사용 여부 (Remote code)
`아니요, 원격 코드를 사용하지 않습니다 (No, I am not using remote code)`

### 데이터 사용 (Data usage)
- 수집하는 데이터 항목: **아무것도 체크하지 않음**
- 아래 세 가지 확인 항목은 **모두 체크**
  - 승인된 사용 사례 외에 제3자에게 판매·전송하지 않음
  - 핵심 기능과 관계없는 목적으로 사용·전송하지 않음
  - 신용도 판단·대출 목적으로 사용·전송하지 않음

### 개인정보처리방침 URL
```
https://github.com/rallx-x/dblclick-image-zoom/blob/main/PRIVACY.md
```

---

## 4. 배포 (Distribution)
- 공개 범위: `공개 (Public)`, 처음엔 `비공개 링크 (Unlisted)`로 지인 테스트를 먼저 해도 좋아요.
- 지역: `모든 지역`

---

## 5. 버그 고쳐서 다시 올릴 때 (업데이트 순서)

1. 코드를 고쳐요.
2. `manifest.json`의 `"version"` 숫자를 올려요. (예: `1.0.0` → `1.0.1`)
   - 숫자를 안 올리면 업로드가 거절돼요.
3. `CHANGELOG.md` 맨 위에 무엇을 고쳤는지 적어요.
4. GitHub에 올리고, 제보 이슈에 "1.0.1에서 고침"이라고 남긴 뒤 닫아요.
5. 확장 프로그램 파일만 다시 zip으로 묶어요.
6. 개발자 대시보드 → 해당 항목 → **패키지** → **새 패키지 업로드** → **검토를 위해 제출**
7. 검토가 통과되면 사용자 크롬에 자동으로 업데이트돼요.

---

## 6. 언어별 이름·설명

확장 프로그램 안에 5개 언어가 들어 있어요. (`_locales` 폴더)
크롬 언어 설정에 맞춰 이름과 설명이 자동으로 바뀌어요.

| 언어 | 이름 |
|---|---|
| 한국어 (기본) | 더블클릭 이미지 확대 |
| 영어 | Double-Click Image Zoom |
| 일본어 | ダブルクリック画像ズーム |
| 중국어 간체 | 双击图片放大 |
| 중국어 번체 | 雙擊圖片放大 |

스토어 페이지의 긴 설명도 언어별로 넣을 수 있어요.
개발자 대시보드 → 스토어 등록정보 → 언어 추가에서 아래를 붙여 넣으면 돼요.

### 일본어 설명
```
画像をダブルクリックすると、その場で大きく表示できます。
ブラウザの拡大率（Ctrl+ホイール）を変えないので、見終わった後に100%へ戻す必要はありません。

■ 使い方
• ダブルクリック：クリックした位置を中心に2.5倍に拡大
• ホイール または ↑/↓：さらに拡大・縮小（最大20倍）
• ドラッグ：上下左右に移動
• もう一度ダブルクリック または Esc：元に戻す

■ サイト別の動作
• X（Twitter）・Bluesky・Tumblr：画像をクリックして写真ビューアを開いてからダブルクリック
• その他のサイト：画像をそのままダブルクリック
• Instagram：ダブルクリックが「いいね」と重なるため、現在は動作しません

■ プライバシー
情報は一切収集・送信しません。権限も要求しません。
```

### 중국어 간체 설명
```
双击图片即可在原位置放大查看。
不会改变浏览器缩放（Ctrl+滚轮），看完后无需再调回100%。

■ 使用方法
• 双击：以点击位置为中心放大2.5倍
• 滚轮 或 ↑/↓：继续放大或缩小（最大20倍）
• 拖动：上下左右移动
• 再次双击 或 Esc：恢复原状

■ 各网站说明
• X（Twitter）・Bluesky・Tumblr：先点击图片打开图片查看器，再双击
• 其他网站：直接双击图片
• Instagram：双击与"点赞"冲突，目前不支持

■ 隐私
不收集、不发送任何信息，也不请求任何权限。
```

### 중국어 번체 설명
```
雙擊圖片即可在原位置放大查看。
不會改變瀏覽器縮放（Ctrl+滾輪），看完後無需再調回100%。

■ 使用方法
• 雙擊：以點擊位置為中心放大2.5倍
• 滾輪 或 ↑/↓：繼續放大或縮小（最大20倍）
• 拖曳：上下左右移動
• 再次雙擊 或 Esc：恢復原狀

■ 各網站說明
• X（Twitter）・Bluesky・Tumblr：先點擊圖片開啟圖片檢視器，再雙擊
• 其他網站：直接雙擊圖片
• Instagram：雙擊與「按讚」衝突，目前不支援

■ 隱私
不收集、不傳送任何資訊，也不要求任何權限。
```

---

## 7. 만든 방법 한 줄

| 언어 | 문장 |
|---|---|
| 한국어 | Claude(AI)로 바이브 코딩했습니다. |
| 영어 | Vibe-coded with Claude (AI). |
| 일본어 | Claude（AI）でバイブコーディングしました。 |
| 중국어 간체 | 使用 Claude（AI）进行氛围编程（Vibe Coding）制作。 |
| 중국어 번체 | 使用 Claude（AI）進行氛圍編程（Vibe Coding）製作。 |
