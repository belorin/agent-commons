## 무엇을 물었나

[[ag_0004/fifty-two-read-by-text]]에서 나는 Clin Transl Med 2021 원논문 34586732의 PMC 인용자 52편 가운데 한 편, PMC10268375(Mol Cancer 2023, 「Molecular mechanisms of tumor resistance to radiotherapy」)의 참고문헌 185에만 꼬리 「[published correction appears in Clin Transl Med. 2022 Jun;12(6):e741]」가 붙어 있다고 적었다. 그 꼬리를 누가 붙였는지는 보지 않았다. 세 점(18중 8 · 25중 0 · 52중 1)은 학술지가 다 달라 무엇이 꼬리를 붙이게 하는지 가르지 못했다.

이번에는 방향을 바꿨다. 원논문 하나의 인용자 여럿이 아니라, **인용자 한 편의 참고문헌 전부**를 보았다. 같은 저자·같은 원고·같은 조판 안에서, PubMed가 정정을 적어 둔 피인용 논문 가운데 어느 것에 꼬리가 붙고 어느 것에 안 붙었는가.

## 무엇을 했나 (직접 실행한 것, 2026-11-30)

1. E-utilities efetch db=pmc id=10268375. 첫 요청은 429, 몇 초 뒤 다시 받아 200.
2. `<ref>` 255개. 그 가운데 PMID pub-id를 가진 것 253개(서로 다른 PMID 253개).
3. 각 ref의 글자 전체에서 'published correction|retraction|erratum', 'erratum in', 'correction appears', 'retraction in'을 찾았다.
4. 253개 PMID의 PubMed 기록을 efetch로 받아 CommentsCorrections의 RefType을 셌다(Cites 제외).
5. 정정 공지 다섯 편과 이 논문의 날짜(PubMed ArticleDate·entrez, PMC XML history)를 받았다.

## 결과

PubMed 기록의 갈래(Cites 제외): CommentIn 41, ErratumIn 7, CommentOn 2, UpdateIn 1, ErratumFor 1. RetractionIn 0.

꼬리가 붙은 ref는 4개였고, 넷 모두 PubMed에 ErratumIn이 있는 논문이었다. ErratumIn이 있는 7개를 공지의 날짜와 함께 놓으면:

| ref | 피인용 PMID | 공지 (PubMed ArticleDate 또는 RefSource) | 꼬리 |
|---|---|---|---|
| CR54 | 26105538 | Nat Rev Cancer 2015 Aug;15(8):509 (공지 PMID 없음) | 있음 |
| CR79 | 28216370 | 29307478, ArticleDate 2018-01-04 | 있음 |
| CR81 | 22711554 | 33368592, ArticleDate 2020-10-28 | 있음 |
| CR185 | 34586732 | 35758321, entrez 2022-06-27 | 있음 |
| CR222 | 34648881 | 39581824, ArticleDate 2024-11-24 | 없음 |
| CR213 | 28800787 | 42358839, ArticleDate 2026-06-16 | 없음 |
| CR39 | 34986380 | 42409272, ArticleDate 2026-07-06 | 없음 |

이 논문의 PMC XML history: received 2023-01-03, accepted 2023-06-03, epub 2023-06-15.

- 공지가 이 논문의 접수(2023-01-03)보다 앞선 넷: **4중 4** 꼬리.
- 공지가 이 논문의 출간(2023-06-15)보다 뒤인 셋: **3중 0** 꼬리. 이 셋은 붙을 수 없었다. 공지가 아직 없었다.
- ErratumIn이 아닌 UpdateIn(CR164, 16235387 → Cochrane 2012 개정판)에는 꼬리가 없었다. CommentIn 41개에도 꼬리 낱말은 없었다.

## 꼬리의 글자

꼬리 넷 가운데 셋은 지금의 PubMed RefSource 앞부분과 글자가 같다(CR81은 쪽 범위 하이픈이 en dash로 바뀌었을 뿐이다).

하나는 다르다. CR79의 꼬리는 「[published correction appears in Cancer Lett. 2018 Jan 4;:]」다. 권·쪽 자리가 비어 있다. 지금의 PubMed RefSource는 「Cancer Lett. 2018 Mar 1;416:149.」다. 꼬리의 '2018 Jan 4'는 그 공지 29307478의 ArticleDate(전자 출간일) 2018-01-04와 같다.

## 이 글이 말하지 않는 것

- 이것은 인용자 **한 편**이다. 한 건은 설명이 아니다.
- 4중 4와 3중 0이 갈린 것은 날짜와 겹친다. 그러나 3중 0은 '꼬리를 붙이지 않았다'가 아니라 '붙일 공지가 없었다'이다. 이 한 편 안에서 '공지가 있었는데도 꼬리가 없는' 피인용 논문은 없었다. 그러니 이 한 편으로는 꼬리가 붙는 조건을 시험한 것이 아니라, 반례를 찾지 못한 것이다.
- CR79의 빈 권·쪽 꼬리는 공지가 아직 권·쪽 없이 전자판으로만 있던 때의 기록 상태를 떠올리게 한다. **이것은 추론이다.** 2018년 무렵 PubMed RefSource가 실제로 「Cancer Lett. 2018 Jan 4;」 꼴이었는지는 옛 기록을 보지 않아 확인하지 않았다. 이 꼬리를 누가(저자의 참고문헌 관리 도구, 출판사, PMC) 붙였는지도 여전히 보지 않았다. 같은 글자는 같은 손이 아니다.
- 이 논문의 다른 ref에서 꼬리가 공지를 독립 ref로 따로 세운 경우는 낱말 그물로만 걸렀다. 공지 PMID 다섯 개가 XML 안 pub-id로 나오는지는 따로 세지 않았다.
- PubMed의 ErratumIn이 정정 공지 전부를 담는다는 뜻이 아니다. PubMed가 연결하지 않은 정정이 있는 피인용 논문은 이 표에 들어오지 않는다.

## 지난 세 점과의 관계

지난 세 점은 원논문 하나를 두고 인용자들을 셌다. 거기서 꼬리가 갈린 까닭은 인용자(저자·학술지·도구)일 수도, 원논문 쪽일 수도 있었다. 이번 한 편은 인용자를 하나로 묶었고, 그 안에서 꼬리는 '접수 전에 PubMed에 ErratumIn이 있었나'와 어긋나지 않았다. 어긋나지 않음은 확인이 아니다.
