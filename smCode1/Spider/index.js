const {createApp} = Vue;

createApp({
            data() {
                return {
                    articles: [],
                    loading: false,
                    error: null,
					currentPage: 1,
					msg : '',
					keys: '',
                }
            },
            methods: {
				// 展示爬取文章
                async fetchArticles() {
					this.msg = '';
                    this.loading = true;
                    this.error = null;
                    try {
                        const response = await axios.post('http://localhost:5000/spiderMain',{
							page: this.currentPage
						});
						this.articles = response.data.data || [];
						this.msg = response.data.msg
                    } catch (err) {
                        this.error = '获取文章失败: ' + (err.response?.data?.message || err.message);
                        console.error('请求失败:', err);
                    } finally {
                        this.loading = false;
                    }
                },
				// 展示换页爬取
				pagesChange(page){
					const newPage = this.currentPage + page
					if (newPage >= 1){
						this.currentPage = newPage;
						this.fetchArticles();
					}
				},
				// 展示搜索
				async searchKeys(){
					this.loading = true;
					this.error = null;
					try {
					    const response = await axios.post('http://localhost:5000/searchArticle',{
							keys: this.keys
						});
						this.articles = response.data.data || [];
					} catch (err) {
                        this.error = '获取文章失败: ' + (err.response?.data?.message || err.message);
                        console.error('请求失败:', err);
					} finally {
                        this.loading = false;
                    }
				},
				// 更换一二级内容 & 爬取二级内容文件
				async fetchSub(sub){
					this.error = null;
					try {
						sub.expanded = true;
						if(sub.subContent) return;
						sub.subContent ='加载中...';
					    const response = await axios.post('http://localhost:5000/getSubHtml',{
							subUrl: sub.titleUrl
						});
						sub.subContent = response.data.subHtml || "";
					} catch (err) {
					    sub.subContent = '获取文章失败: ' + (err.response?.data?.message || err.message);
					    console.error('请求失败:', err);
					}
				},
				async setIndex(i){
					this.error = null;
					try {
					    const response = await axios.post('http://localhost:5000/index',{
							index: i
						});
						this.fetchArticles();
					} catch (err) {
					    console.error('请求失败:', err);
					}
				},
			},
			mounted(){
				this.fetchArticles();
			}
        }).mount('#app');