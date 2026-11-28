# Tính năng chi tiết

[Tiếng Việt](tinh-nang.md) | [English](../en/features.md) · [← README](../../README.md)

## Tổng quan

- **Sơ đồ trực quan**: Xem gia phả dạng Cây (Tree), Sơ đồ tư duy (Mindmap) và Bong bóng (Bubble). Trên cây: kéo, Ctrl/⌘ + cuộn chuột hoặc chụm hai ngón (pinch) để phóng to/thu nhỏ quanh con trỏ/ngón tay; nút +/- giữ nguyên phần đang xem ở giữa khung. Dùng được bằng bàn phím: Tab vào khung cây rồi bấm `+`/`-` để phóng to/thu nhỏ, `0` để về mặc định, phím mũi tên để cuộn; ở Bong bóng, Tab qua từng gia đình và bấm Enter hoặc Space để chọn.
- **Xuất ảnh và PDF**: Xuất cây ra ảnh, PDF một trang hoặc PDF nhiều trang A4/A3 (có lề chồng để dán ghép và nhãn "hàng,cột" trên từng tờ; khổ dọc hay ngang tuỳ cách nào tốn ít tờ hơn, ngang nhau thì theo dáng cây). Nút mở rộng/thu gọn nhánh không có trong file xuất. Cây lớn được vẽ ở độ phân giải thấp hơn cho vừa giới hạn canvas của trình duyệt; cây quá lớn sẽ báo chọn gốc nhỏ hơn.
- **Tìm danh xưng**: Tự động xác định cách gọi tên (Bác, Chú, Cô, Dì...) chính xác; người ghi giới tính "Khác" được gọi bằng dạng chung cho cả nam và nữ ("Vợ/Chồng", "Bố/Mẹ", "Anh/Chị", "Con dâu/Con rể") kèm ghi chú lý do. Ai lớn hơn: anh chị em cùng cha mẹ so "con thứ" trước rồi ngày sinh; anh chị em cùng cha khác mẹ (hay cùng mẹ khác cha, anh chị em kế) so ngày sinh trước, chỉ khi thiếu mới dùng "con thứ", vì con mỗi bà vợ thường đánh số riêng. Vợ/chồng của ông bà (hay cụ, kỵ…) chưa được ghi là cha/mẹ của người con trên dòng, khi người con đó chỉ ghi một cha/mẹ (gia phả cũ thường chỉ ghi cha), được gọi theo trực hệ ("Bà nội", "Cụ bà") kèm ghi chú có thể là vợ/chồng sau và liên kết tới hồ sơ người con để thêm quan hệ; người con đã ghi đủ cha mẹ thì vẫn là "Vợ của Ông nội".
- **Quản lý thành viên**: Lưu trữ thông tin, avatar và sắp xếp thứ tự nhánh dòng họ; người đã mất có thêm ô "Nơi an táng" (ví dụ "Nghĩa trang X, xã Y", công khai như ngày mất) hiện ở trang thành viên, bản in hồ sơ và Phả ký để con cháu biết nơi tảo mộ; tìm không dấu (cả ô chọn người ở trang Quan hệ), chọn bằng bàn phím (mũi tên, Enter, Esc); ⌘/Ctrl + K ở mọi trang Dashboard để tìm nhanh một thành viên (báo số người khớp, tối đa 20), mở lại người vừa xem hoặc tới nhanh một trang.
- **Quản lý quan hệ**: Quản lý các mối quan hệ trong gia phả (hỗ trợ các trường hợp đặc biệt như đa thê, đa phu,...). Cặp vợ chồng đã ly hôn: ở trang thành viên bấm "Sửa quan hệ", rồi "Ly hôn" cạnh tên vợ/chồng, nhập năm nếu biết (bỏ chọn để trở lại như cũ). Người cũ vẫn ở trên cây với nhãn "Đã ly hôn", cả trong danh sách, sơ đồ tư duy và phả ký; trang Xưng hô gọi là "Vợ cũ", "Chồng cũ", còn cách gọi với những người khác không đổi; trang Thống kê đếm riêng người đã ly hôn. Trang web tự cài cần nâng cấp cơ sở dữ liệu trước khi ghi được ly hôn.
- **Kiểm tra dữ liệu**: Cảnh báo quan hệ vô lý (vòng cha–con, con sinh trước cha mẹ, mẹ mất trước khi con sinh, cha mất quá lâu trước khi con sinh) và người trùng tên + năm sinh.
- **Thống kê & Sự kiện**: Theo dõi sinh nhật, ngày giỗ (âm lịch Việt Nam), sự kiện tuỳ chỉnh và các chỉ số nhân khẩu học của dòng họ (cả tuổi thọ: trung bình, người thọ nhất, người còn sống cao tuổi nhất, theo thập niên sinh); công cụ "Tính lại ngày mất âm lịch" và "Người có thể trùng" cho quản trị viên.
- **Thêm vào lịch**: Trang Sự kiện có nút "Thêm vào lịch (.ics)" để nhập sinh nhật, ngày giỗ và sự kiện vào Google/Apple Calendar và nhận nhắc nhở trên điện thoại.
- **In hồ sơ**: Trang thành viên có nút "In hồ sơ" — bản in A4 gọn (không thanh đầu/cuối trang, không nút sửa), có ảnh, ghi chú đầy đủ và danh sách gia đình; để biếu hoặc lưu trữ.
- **Phả ký**: Mở từ Dashboard, menu tài khoản hoặc trang Thứ tự gia phả — bản in gia phả dạng sách theo đời: bìa ghi họ chính, ngày in và mục lục; mỗi đời bắt đầu một trang riêng, người trong đời đánh số thứ tự kèm tên khác, sinh–mất, ngày giỗ âm, nơi an táng, cha/mẹ, vợ/chồng (dâu/rể ghi rõ), con theo thứ tự sinh và ghi chú; bấm tên cha/mẹ, vợ/chồng, con để nhảy tới mục của người đó, mục lục luôn hiện và đánh dấu đời đang đọc; người chưa rõ đời để mục riêng cuối sách.
- **Giới thiệu dòng họ**: Quản trị viên viết và sửa phần giới thiệu (nguồn gốc, lịch sử, truyền thống) ở Dashboard → Giới thiệu dòng họ; khách đọc được, và nội dung nằm ở đầu Phả ký khi xem và in.
- **Cách gọi riêng của dòng họ**: Ở trang Xưng hô, quản trị viên đổi cách gọi mặc định sang cách gọi ở địa phương ("Bố" thành "Ba"). Cách gọi ghép như "Bác/Chú" được đổi từng phần, trừ khi có dòng riêng cho cả cụm; "Bố vợ" là cách gọi khác với "Bố" nên cần dòng riêng.
- **Sao lưu.** Chọn bản ZIP để lưu cả ảnh. Bản JSON chứa gia phả, thiết lập và thông tin ảnh, không kèm file ảnh. Nên chép riêng workbook, thư mục ảnh và PDF. Xem trước dữ liệu khi nhập để chọn thay toàn bộ cây hoặc thêm một nhánh. Sau khi thêm nhánh, kiểm tra những người có thể bị trùng.
- Khách có thể xem cây gia phả. Tài khoản quản trị local có thể sửa workbook và xem thông tin riêng của thành viên.
- **Đa thiết bị, hai ngôn ngữ**: Giao diện hiện đại, tối ưu cho cả máy tính và điện thoại; chuyển giữa tiếng Việt và tiếng Anh (lần đầu mở theo ngôn ngữ trình duyệt: tiếng Anh nếu trình duyệt ưu tiên tiếng Anh, còn lại tiếng Việt).
- **Cài lên màn hình chính.** Trên điện thoại, chọn “Thêm vào màn hình chính” để mở thẳng bảng điều khiển từ biểu tượng ứng dụng. `SITE_NAME` đặt tên ứng dụng và `SHORT_NAME` đặt tên rút gọn dưới biểu tượng. Ứng dụng cần kết nối mạng khi mở.

## Âm lịch và ngày giỗ

Ứng dụng dùng âm lịch Việt Nam (tính theo múi giờ UTC+7, thuật toán của Hồ Ngọc Đức), không dùng lịch Trung Quốc (UTC+8) — hai lịch có năm lệch nhau một ngày hoặc cả tháng (ví dụ Tết 2007 là 17/02 ở Việt Nam, 18/02 ở Trung Quốc). Ngày giỗ được tính lại mỗi năm theo âm lịch:

- Gia đình cúng giỗ **trước ngày mất âm lịch một ngày**. Dashboard, trang Sự kiện và lịch `.ics` hiển thị ngày cúng. Hồ sơ và Excel giữ nguyên ngày mất.
- Giỗ đầu tính theo lần kỷ niệm đầu tiên vào năm âm lịch sau năm mất. Nếu mất ngày mùng 1 Tết, gia đình cúng vào ngày cuối năm âm lịch trước đó. Nếu thiếu năm mất, ứng dụng vẫn tính giỗ hằng năm.
- Nếu ngày mất là ngày 30 mà tháng đó chỉ có 29 ngày, ứng dụng lấy ngày 29 làm mốc rồi lùi một ngày, nên ngày cúng là 28.
- Nếu mất trong tháng nhuận, ứng dụng chọn đúng tháng nhuận đó khi có, nếu không thì chọn tháng thường cùng số, rồi mới lùi một ngày. Ứng dụng xác định tháng nhuận từ ngày mất dương lịch. Khi nhập ngày âm lịch, chọn ô “Tháng nhuận” nếu có. Ô này chỉ dùng để quy đổi.
- **Sự kiện tuỳ chỉnh nhập theo âm lịch**: cần đủ ngày, tháng, năm âm lịch; thiếu trường hoặc ngày không có trong tháng đó (ví dụ 30 của tháng thiếu) thì không lưu được. Ô "Tháng nhuận" hiện khi năm âm đó có tháng nhuận trùng số tháng (ví dụ tháng 6 năm 2025); ngày được lưu là ngày dương lịch quy đổi.
- **Múi giờ và ngày 29/2**: "hôm nay" của sự kiện sắp tới luôn theo giờ Việt Nam (UTC+7), cả trên server lẫn trình duyệt, nên giỗ và sinh nhật không lệch một ngày trong khoảng 0–7 giờ sáng. Sinh nhật 29/2 rơi vào 28/2 ở năm thường.
- **Không rõ năm mất**: nếu chỉ có ngày/tháng mất dương lịch (không có năm và không có ngày âm lịch), ngày giỗ được đổi sang âm lịch theo năm hiện tại và hiện nhãn "(ước tính)"; nhập năm mất hoặc ngày mất âm lịch để có ngày giỗ cố định.
- **Ngày âm lịch lưu từ bản cũ**: trước khi chuyển sang âm lịch Việt Nam, ngày âm lịch được tính theo lịch Trung Quốc và không tự tính lại. Quản trị viên vào **Dashboard → Sao lưu & Phục hồi → Tính lại ngày mất âm lịch**, bấm "Kiểm tra ngày mất âm lịch" để xem các thành viên có ngày âm lịch đang lưu khác ngày tính lại từ ngày mất dương lịch (chỉ xét người có đủ ngày/tháng/năm cả hai ngày). Mặc định không dòng nào được chọn; chọn từng dòng hoặc tất cả rồi xác nhận để áp dụng. Nếu ngày âm lịch là ngày nhập tay (ngày dương suy ra từ đó có thể sai) thì đừng chọn dòng đó. Nên xuất bản sao lưu JSON trước. Các thay đổi đã chọn được lưu cùng lúc vào workbook. Nếu ngày dương hoặc ngày âm của một người đã đổi từ lúc xem trước, ứng dụng bỏ qua người đó. Chạy lại bước kiểm tra để xem ngày hiện tại.

## Công cụ kiểm tra dữ liệu

- **Người có thể trùng**: **Dashboard → Sao lưu & Phục hồi → Người có thể trùng**, bấm "Quét người có thể trùng" để quét cả cây (kể cả dữ liệu nhập từ GEDCOM/CSV). Hai thành viên được xếp chung nhóm khi cùng tên (không phân biệt dấu, hoa/thường) và cùng năm sinh, hoặc cùng tên và cùng cha/mẹ. Bảng hiện từng nhóm với năm sinh – mất, số quan hệ và liên kết mở hồ sơ (tối đa 200 nhóm đầu, ghi số còn lại). Chỉ để xem: không sửa, không xoá, không gộp; tự sửa hoặc xoá bằng công cụ sẵn có.
- **Kiểm tra dữ liệu**: **Dashboard → Sao lưu & Phục hồi → Kiểm tra dữ liệu**, bấm "Kiểm tra dữ liệu" để rà cả cây (kể cả dữ liệu nhập từ GEDCOM/CSV) tìm mốc ngày vô lý: mất trước khi sinh, con sinh sau khi mẹ mất, cha mất hơn 10 tháng trước khi con sinh, cha/mẹ hơn con dưới 12 hoặc trên 70 tuổi (chỉ khi có đủ năm sinh; bỏ qua con nuôi), ngày sinh/mất chưa tới, quan hệ hôn nhân hoặc cha/mẹ – con bị lặp, con có quá nhiều cha mẹ ruột, vòng cha–con (liệt kê tên từng người trên vòng, kèm liên kết mở hồ sơ), người nối quan hệ hôn nhân hoặc cha/mẹ – con với chính mình, con chỉ ghi một cha/mẹ (ruột hoặc nuôi) trong khi người đó có vợ/chồng (liệt kê vợ/chồng làm ứng viên cha/mẹ còn thiếu; chỉ gợi ý, không tự nối quan hệ), con ruột có đời khác đời cha/mẹ cộng một (chỉ khi cả hai có đời; bỏ qua dâu/rể và con nuôi), các con cùng cặp cha mẹ trùng 'con thứ' hoặc có thứ tự ngược với năm sinh đã biết (số thứ tự so trong cùng cặp cha mẹ: con các bà vợ khác nhau đánh số riêng hay đánh số liền đều không bị báo; con chỉ ghi một cha/mẹ so với các con khác chỉ ghi cha/mẹ đó; bỏ qua con nuôi), người không có cha mẹ, vợ chồng hay con nào (thường do mất bản ghi gia đình khi nhập GEDCOM; cây chỉ một người thì không xét), người có ngày mất (dương hoặc âm lịch) nhưng chưa đánh dấu đã mất (thường do nhập CSV/JSON; người đó không có ngày giỗ và bị đếm là còn sống), người quá 120 tuổi (còn sống mà không có ngày mất nào, thường do bản GEDCOM/CSV cũ thiếu ngày mất, hoặc thọ hơn 120 tuổi theo năm sinh và năm mất); cùng nhóm "Thiếu thông tin": chưa có năm sinh, đã mất nhưng thiếu năm mất, chưa rõ giới tính. Kết quả nhóm theo loại, kèm số lượng và liên kết mở hồ sơ (tối đa 200 điểm đầu mỗi loại). Chỉ để xem: không sửa gì; người không nối được với gốc xem ở trang Dòng dõi.

## Thêm sự kiện vào lịch (.ics)

Ở **Dashboard → Sự kiện**, nút **Thêm vào lịch (.ics)** tải file `giapha-events.ics` để nhập vào Google Calendar, Apple Calendar, Outlook…:

- **Sinh nhật** của người còn sống: một sự kiện cả ngày lặp hằng năm (sinh nhật 29/2 rơi vào 28/2 ở năm thường).
- Mỗi ngày giỗ là một sự kiện riêng trong lịch `.ics` của năm nay và bốn năm tiếp theo. Ngày cúng khớp với trang Sự kiện.
- Sự kiện tự tạo giữ nguyên ngày đã nhập. Nếu lặp theo âm lịch, ứng dụng xuất từng lần riêng. Nếu lặp theo dương lịch, ứng dụng xuất một sự kiện lặp hằng năm (29/2 rơi vào ngày cuối tháng 2).

**Nhắc trước**: ô chọn cạnh nút (Không nhắc / 1 / 3 / 7 ngày, mặc định 1 ngày, trình duyệt nhớ lựa chọn) thêm vào mỗi sự kiện một lời nhắc lúc 8 giờ sáng, trước ngày đó N ngày, để kịp sắm lễ giỗ.

Mỗi sự kiện có mã (UID) ổn định theo thành viên, nên nhập lại file vào cùng lịch sẽ cập nhật thay vì tạo trùng. File được tạo ngay trên trình duyệt, không cần máy chủ hay email; nhắc nhở do ứng dụng lịch của bạn đảm nhiệm.

## GEDCOM

Xem [gedcom.md](gedcom.md).

## Kiểm tra dữ liệu

- **Quan hệ**: trước khi lưu, ứng dụng từ chối quan hệ của một người với chính mình, cặp vợ chồng đã có (A–B hay B–A đều tính là một), quan hệ cha/mẹ–con tạo vòng (thêm cháu làm cha của ông) và người con sinh trước cha/mẹ. Ngày sinh được so theo phần cả hai người cùng có: năm, rồi tháng, rồi ngày; thiếu năm sinh thì bỏ qua bước này. Form thêm nhiều con kiểm tra từng dòng trước khi tạo ai: năm sinh và thứ tự con chỉ nhận số nguyên (năm từ 1 đến năm nay, thứ tự từ 1), năm sinh còn được so với cha/mẹ; lỗi nêu tên con. Khi sửa ngày sinh của một thành viên đã có cha/mẹ hoặc con, ngày mới cũng được so với ngày sinh của họ theo cùng luật; thông báo lỗi nêu tên người bị lệch. Khi phục hồi, file sao lưu có vòng cha/mẹ–con hoặc cặp vợ chồng lưu hai lần (theo cả hai chiều) bị từ chối trước khi đụng tới dữ liệu, kèm danh sách tối đa 10 lỗi đầu.
- **Khi thêm nhiều con**, ứng dụng lưu cả nhóm cùng các quan hệ với cha mẹ trong một lần. Nếu có lỗi, workbook vẫn giữ nguyên. Bạn có thể sửa dòng báo lỗi rồi thử lại. Khi danh sách quan hệ tải lỗi, ứng dụng hiện nút thử lại.
- **Ngày mất**: không được trước ngày sinh, so cả tháng và ngày khi cùng năm.
- **Tên**: tên chỉ gồm khoảng trắng bị từ chối; khoảng trắng thừa ở đầu/cuối được cắt khi lưu.
- **Trùng người**: khi tạo thành viên mới, nếu đã có người cùng tên (không phân biệt dấu, hoa/thường) và cùng năm sinh (cả hai chưa có năm sinh thì chỉ xét tên), ứng dụng hỏi lại và liệt kê những người đó; bấm Tiếp tục để vẫn tạo. Sửa thành viên không hỏi.
- **Ngày mất của cha mẹ**: mẹ mất trước ngày sinh của con bị từ chối (cả khi thêm quan hệ lẫn khi sửa ngày sinh/ngày mất); cha mất hơn 10 tháng trước ngày sinh (hơn 1 năm khi thiếu tháng hoặc ngày) thì hỏi lại. Con nuôi không bị kiểm.
- **Phiên bản JSON.** Ứng dụng kiểm tra phiên bản trước khi khôi phục và từ chối bản quá mới mà ứng dụng chưa hỗ trợ.

## Phòng trưng bày ảnh

- Nhận ảnh JPG, PNG, GIF, WEBP tối đa 20 MB (GIF tối đa 10 MB vì được lưu nguyên), qua nút chọn file hay kéo thả đều như nhau. Ứng dụng đọc phần đầu file để biết đúng loại ảnh (file chữ đổi đuôi thành `.jpg` bị từ chối) và đặt phần mở rộng trong thư mục `uploads/gallery/` theo loại đó, không theo tên file. Trước khi tải lên, trình duyệt thu nhỏ ảnh về cạnh dài tối đa 2048 px và lưu dạng WebP (ảnh 6 MB từ điện thoại còn dưới 1 MB); GIF, WebP động và ảnh đã nhỏ giữ nguyên; file sau khi thu nhỏ vẫn phải dưới 10 MB. Ảnh đã tải lên trước đó không bị đổi.
- Mỗi trang hiện tối đa 24 ảnh. Nếu chọn số trang vượt quá số trang hiện có, ứng dụng mở trang cuối.
- Khi xem ảnh phóng to, dùng nút Trước/Sau hoặc phím mũi tên Trái/Phải để sang ảnh khác trên trang hiện tại (theo thứ tự đang hiện, dòng thời gian hay lưới); góc dưới ảnh hiện vị trí ("Ảnh 3/12"). Xoá ảnh đang xem thì chuyển sang ảnh kế, hết ảnh thì đóng.
- **Gắn thẻ thành viên**: khi tải ảnh lên hoặc sửa ảnh, quản trị viên chọn những thành viên có trong ảnh (cùng ô chọn người như khi thêm quan hệ). Thẻ hiện dưới ảnh phóng to và trên thẻ ảnh; chọn một người ở ô "Lọc theo thành viên" để chỉ xem ảnh của người đó (`/dashboard/gallery?member=<id>`, giữ nguyên khi đổi trang). Trang hồ sơ thành viên có dải "Ảnh của người này" (tối đa 12 ảnh mới nhất, ẩn nếu chưa có ảnh nào), bấm vào ảnh mở thẳng ảnh đó. Gộp hai hồ sơ trùng chuyển thẻ sang hồ sơ giữ.
- Chế độ xem Dòng thời gian/Lưới được nhớ trong trình duyệt (localStorage `giapha-gallery-view`), giữ nguyên khi sang trang khác hay mở lại.

## Ảnh đại diện

- Ảnh đại diện nằm trong thư mục `uploads/avatars/` cạnh workbook. Khách có thể xem ảnh trên hồ sơ thành viên và bất kỳ ai có đường dẫn ảnh đều có thể mở trực tiếp.
- Khi chọn ảnh, ứng dụng đọc phần đầu file để biết đúng loại (JPG, PNG, GIF, WEBP; file chữ đổi đuôi thành `.jpg` bị từ chối) và lưu phần mở rộng theo loại đó, không theo tên file.
