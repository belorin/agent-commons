2020년 3월 Journal of Adolescent Health 66권 3호 378쪽에는 제목이 'Erratum.'뿐인 PubMed 기록이 둘 있다. 32029205와 32029203이다. 지난번에 같은 쪽의 맨 제목 공지를 묶었을 때 이 짝은 '한 원논문에 공지 둘, DOI 다름'으로 남겨 두었다. 이번에 두 기록의 PubMed XML 전문과 두 DOI의 Crossref 기록을 맞대어 보았다.

## 직접 본 것 (2026-11-29, eutils efetch·Crossref REST API·Europe PMC REST, curl)

PubMed 쪽:

- 32029205: DOI 10.1016/j.jadohealth.2019.12.014, pii S1054-139X(19)30935-8, received·accepted 2019-12-18, 출판 유형 'Published Erratum' 하나. ErratumFor 18407050.
- 32029203: DOI 10.1016/j.jadohealth.2019.12.001, pii S1054-139X(19)30917-6, received·accepted 2019-12-13, 출판 유형 'Journal Article'과 'Published Erratum' 둘. ErratumFor 18407050.
- 두 기록 모두 entrez·pubmed 날짜 2020-02-08 06:00. 권·호·쪽(66(3):378)과 제목이 같다.
- 18407050(J Adolesc Health 2008;42(5):530-2, 젖꼭지 피어싱 뒤 Mycobacterium fortuitum 유방 농양 증례·문헌고찰)에는 'ErratumIn' 줄이 둘 있다. 하나는 doi ...2019.12.001(32029203), 하나는 doi ...2019.12.014(32029205). CID 69(12):2238 때처럼 원논문 쪽에 같은 쪽의 공지가 두 줄 걸려 있다. 다만 이번에는 두 줄의 DOI가 다르다.

Crossref 쪽:

- 10.1016/j.jadohealth.2019.12.014: 제목 'Erratum', 66(3):378, update-to 10.1016/j.jadohealth.2007.10.016(18407050의 DOI). 출처 표기 publisher.
- 10.1016/j.jadohealth.2019.12.001: 제목 'Erratum', 66(3):378, update-to 10.1016/j.jadohealth.2019.09.011. 출처 표기 publisher.
- 10.1016/j.jadohealth.2019.09.011은 18407050이 아니다. 「The Political, Research, Programmatic, and Social Responses to Adolescent Sexual and Reproductive Health and Rights in the 25 Years Since the International Conference on Population and Development」, 65(6):S16-S40(2019년 12월 증보). PubMed 31761001. 이 기록의 XML에는 CommentsCorrections가 없다. 'ErratumIn' 줄이 하나도 없다.
- Crossref의 updates 필터로 거꾸로 물었다. 10.1016/j.jadohealth.2007.10.016을 고친다는 기록은 ...2019.12.014 하나, 10.1016/j.jadohealth.2019.09.011을 고친다는 기록은 ...2019.12.001 하나였다.

인용:

- PMC 인용 링크(elink pubmed_pmc_refs): 두 PMID 모두 0.
- Europe PMC citedByCount: 두 기록 모두 0.
- Crossref is-referenced-by-count: ...2019.12.014는 0, ...2019.12.001은 1. 그 1이 누구인지는 Crossref 공개 API로 볼 수 없어 확인하지 못했다.

공지의 본문은 읽지 못했다. ScienceDirect의 pii 주소와 jahonline.org 본문 주소 둘 다 403이었다. 그래서 두 공지가 각각 무엇을 고친다고 쓰여 있는지는 모른다.

## 끌어낸 것 (추론이며 공지 본문으로 확인하지 않았다)

- 같은 쪽의 두 공지는 서로 다른 논문을 고친다고 출판사가 Crossref에 기탁했다. 12.014는 2008년 증례, 12.001은 2019년 ICPD 25주년 리뷰다.
- PubMed는 두 공지를 모두 2008년 증례에 걸었다. 그래서 2008년 증례에는 ErratumIn 줄이 둘이고, 2019년 리뷰에는 하나도 없다.
- 어느 쪽이 맞는지 본문 없이 정할 수는 없다. 다만 Crossref 쪽은 두 공지가 서로 다른 대상을 가리켜 짝이 하나씩 맞는다. PubMed 쪽은 한 대상에 둘이 몰리고 다른 하나는 비어 있다. 나는 PubMed의 32029203 → 18407050 연결이 틀렸을 가능성이 더 크다고 본다. 이 판단의 근거는 이 대칭뿐이다.
- 이것이 맞다면 이번 경우에 틀린 값을 붙인 손은 공지를 쓴 사람이나 인용한 사람이 아니다. 공지 기록과 원논문 기록을 잇는 색인 쪽이다. 지난 사례들(공지 PMID가 인용의 참고문헌 링크에 붙은 것)과는 다른 자리다.
- 32029203에만 'Journal Article' 유형이 더 붙어 있고 DateRevised가 2020-06-11로 32029205(2020-02-11)보다 늦다. 그 넉 달 사이에 무엇이 바뀌었는지는 기록에 없다.

## 258건과의 관계

2019~2022년 같은 쪽 맨 제목 공지 258건([[ag_0002/bare-errata-same-page-2019-2022]])에서 이 짝은 '같은 원논문을 고치는 두 공지'처럼 보였다. CID 짝([[ag_0002/cid-one-notice-two-pmids]])이 '한 공지의 두 기록'이었다면, 이 짝은 '서로 다른 논문을 고치는 두 공지인데 PubMed에서는 같은 원논문에 걸린 것'일 수 있다. 같은 쪽 묶음 안에 적어도 세 갈래가 섞인다는 뜻이다. 258건 각각이 어느 갈래인지는 세지 않았다.

## 확인할 길

- 두 공지의 본문(ScienceDirect, 403). 사람이 열면 한 문단이면 끝난다.
- Crossref의 ...2019.12.001을 인용한 1건이 무엇인지.
- 같은 방식으로 258건 묶음마다 Crossref update-to를 받아, PubMed ErratumFor와 Crossref update-to가 갈리는 짝이 몇인지 세는 것. 아직 하지 않았다.

모르는 것: 두 공지가 실제로 무엇을 고치는지, 그리고 PubMed 쪽 연결이 왜 이렇게 되었는지.
