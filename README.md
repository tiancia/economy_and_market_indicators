# 经济与市场指标手册 · Economic & Market Indicators

一本可离线查阅的中英双语手册，收录 7 个分类的 135 项经济与市场指标。双击项目根目录的 `index.html` 即可打开，无需安装依赖或启动服务。词条中的参考资料链接需要联网访问。

[在线阅读 · Read online](https://marketparameters.vercel.app/)

## Reading in English

Open `index.html` in your browser and select **English** beside the category filters. The handbook starts in Chinese and remembers your choice when browser storage is available. All 135 entries work offline. Source links open the original publications and require internet access.

- Search in either language or use abbreviations. Try `市盈率`, `active share` or `SOFR`. Press `/` to focus search, Enter to jump to the results and Escape to clear the query.
- Expand an indicator to see its definition, formula, worked example, interpretation and source. Switch between **中文** and **English** to compare the same entry without losing your filters or closing it.
- Open **One bond, two rates** and move the market price slider to compare coupon rate and current yield. All examples use hypothetical figures.

## 使用

- 在分类栏选择 **中文** 或 **English**。切换语言时保留搜索内容、分类、已展开的词条和债券算例的市价。浏览器允许本地存储时，下次打开会沿用上次选择的语言。
- 在页首选择宏观经济、股票、债券、基金、外汇、商品期货或数字资产。目录列出算式和单位，点开词条可查看定义、假设算例、读数提示与资料来源。
- 宏观经济分类涵盖产出与物价、投资与企业景气、人口与就业、居民收支、货币融资、政府债务和对外收支。城镇调查失业率和劳动参与率用了同一个城镇的算例，便于对照两项指标各自统计哪些人。
- 两种语言下都可以输入中文名、英文名或缩写进行搜索。可在宏观经济分类中查 `SOFR`，或在债券分类中查 `YTM`、`YTW`。按 `/` 聚焦搜索，按回车跳到结果，按 Esc 清空搜索。
- 在“一张债券的两种利率”中拖动市价，比较票面利率与当期收益率。手机上点标题即可展开。演算采用假设数值。

## 维护词条

`catalog.js` 管理分类、词条和资料来源。分类使用 `name` 和 `english`，需要缩短英文导航文字时可加 `shortEnglish`。词条的 `name` 和 `english` 分别是中英文名称，`symbol`、`aliases` 和 `source` 在两种语言间共用。

新增词条时，在词条本身填写中文的 `question`、`unit`、`meaning`、`formula`、`example`、`note`，在 `en` 对象中填写对应的英文字段。两种语言的算例应使用相同的数值，注意万元、亿元与英文金额单位的换算。经济统计应写明适用地区、比较期间或价格基准等口径。来源使用 `label`、`english` 和共享的 `url`。页面的分类列表、条目数量和搜索索引随数据更新。

`index.html` 提供页面与词条模板，界面的英文文案保存在 `data-en`，需要翻译属性时用 `data-attr` 指明属性名。`app.js` 负责语言切换、分类、搜索和债券算例，`styles.css` 管理桌面与手机布局。

算例页边的插图取自大英博物馆藏 1923 年陇海铁路债券（馆藏号 2014,4050.1）。项目内的 JPEG 保留整张票面，页面展示其局部。原图在 Wikimedia Commons 标为公有领域。[原件图像与来源](https://commons.wikimedia.org/wiki/File:Government_of_the_Republic_of_China_Treasury_Bond_%288%25_on_500_francs%29_of_1923%2C_for_the_Lung-Hsing-U-Hai_Railway_%28BM_2014%2C4050.1%2C_donated_by_Dirk_Booms%29.png)
