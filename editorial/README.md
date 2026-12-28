# Writing a Zawvee post

Deliver **post.txt** with every approved video. It is the copy that travels with the upload. **captions.srt** is the timed transcript. Never paste a subtitle file into the social caption.

## Where the hook goes

Lead the first frame with a question or a visible puzzle. Use the first line of the post to make a second way into the same idea. Give the learner the answer before the fixed Zawvee close. An optional follow-up question can go in the post. Preserve the final 4.8 seconds for the brand.

YouTube’s Shorts interview describes the importance of the first second. TikTok’s creative guide separates the opening, explanation and close. X recommends concise, conversational posts and one or two hashtags. These are editorial cues, not guarantees of reach. [YouTube Shorts interview](https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/) · [TikTok Creative Codes](https://ads.tiktok.com/business/library/Creative_Codes_ENG.pdf#page=6) · [X posting guidance](https://business.x.com/en/basics/get-your-business-started-with-x)

## Using the 250 examples

Each of the five supplied WhatsApp images contained two groups of 25 business and creator prompts. The images describe past impression counts without linked posts, typical performance or a comparison group. We did not independently verify those counts. [hooks.json](hooks.json) contains 250 newly written openings for school topics. The raw screenshots stay outside the repository.

| Source approach | Adaptation for students |
|---|---|
| Systems and playbooks | Change one thing and let the viewer predict the result. |
| Tools and workflows | Use a familiar object to make a hidden process visible. |
| Step-by-step guides | Set a small challenge the animation can actually solve. |
| Results and proof | Compare measured outcomes under the same conditions. |
| Lists and habits | Give two or three choices and a reason to choose. |
| Contrarian opinions | Test a plausible misconception without mocking the learner. |
| Curiosity | Pause before the surprising step. |
| Frameworks | Match the same parts before and after a transformation. |
| Money and careers | Use an everyday choice such as sharing lunch or comparing sizes. |
| Mistakes | Demonstrate where a tempting shortcut fails. |

The tracker attaches three relevant examples to each brief. An exact topic match comes first when available. For a different topic, borrow the question structure and write a new sentence. Avoid repeated openers in neighbouring releases. No leaked secrets, false personal stories, fake statistics, profanity, shaming, manufactured urgency or promises about marks or impressions.

## Write the actual caption

Write in the voice of a curious teacher speaking to one person. Anchor it to the actual shot. Give a question or observation, a concrete detail, and space to think. Shorten it if it sounds like an ad. Read it aloud once. Write a fresh post even if you reuse a visual component.

In lesson.json supply the following fields, with no extra hashtags or brand repetitions.

```json
{
  "post": {
    "hook": "Would you trade a 12-inch pizza for two 8-inch ones?",
    "body": "Two boxes look like a better deal. Before you order, draw a line from the middle of each pizza to the crust.",
    "topicTag": "Geometry"
  }
}
```

The engine adds **#Zawvee #Geometry** on a separate line and limits the whole post to 260 characters. Pick one accurate topic tag in plain letters and numbers. The caption is shared across X, TikTok, Instagram, YouTube Shorts descriptions and LinkedIn. It is separate from a YouTube title. Check the actual platform composer before posting. Never publish automatically.

For the first 30 posts, record the opening style and topic alongside viewing time, completions, shares and impressions at the same age on each platform. Compare similar subjects and age groups. A high impression count alone cannot identify why an individual post worked.
