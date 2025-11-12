// index.js
const app = getApp()

Page({
  data: {
    swiperArticles: [],
    navItems: [
      { name: '首页' },
      { name: '资讯' },
      { name: '影像' },
      { name: '器材' },
      { name: '教程' }
    ],
    articles: [],
    currentPage: 1,
    loading: false,
    hasMore: true,
    currentNav: 0,
    showTopButton: false,
    scrollTop: 0,
    searchText: ''
  },

  onLoad() {
    this.loadInitialData()
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.loadInitialData()
    wx.stopPullDownRefresh()
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    this.loadMore()
  },

  loadInitialData() {
    this.setData({ 
      loading: true,
      currentPage: 1,
      hasMore: true
    })
    
    // 获取轮播图数据
    wx.request({
      url: 'http://localhost:5000/spiderMain',
      method: 'POST',
      data: { page: 1 },
      success: (res) => {
        if (res.data.data && res.data.data.length > 0) {
          console.log('轮播图数据:', res.data.data.slice(0, 5))
          this.setData({
            swiperArticles: res.data.data.slice(0, 5),
            articles: res.data.data
          })
        }
      },
      complete: () => {
        this.setData({ loading: false })
      }
    })
  },

  changeNav(e) {
    const index = e.currentTarget.dataset.index
    this.setData({
      currentNav: index,
      currentPage: 1,
      articles: [],
      hasMore: true
    })
    
    // 切换导航时重新加载数据
    wx.request({
      url: 'http://localhost:5000/index',
      method: 'POST',
      data: { index: index },
      success: () => {
        this.loadArticles()
      }
    })
  },

  loadArticles() {
    if (this.data.loading || !this.data.hasMore) return
    
    this.setData({ loading: true })
    
    wx.request({
      url: 'http://localhost:5000/spiderMain',
      method: 'POST',
      data: { page: this.data.currentPage },
      success: (res) => {
        if (res.data.data && res.data.data.length > 0) {
          this.setData({
            articles: [...this.data.articles, ...res.data.data],
            currentPage: this.data.currentPage + 1
          })
        } else {
          this.setData({ hasMore: false })
        }
      },
      complete: () => {
        this.setData({ loading: false })
      }
    })
  },

  loadMore() {
    if (!this.data.loading && this.data.hasMore) {
      this.loadArticles()
    }
  },

  goToArticle(e) {
    const url = e.currentTarget.dataset.url
    wx.navigateTo({
      url: `/pages/article/article?id=${encodeURIComponent(url)}`
    })
  },

  // 搜索输入处理
  onSearchInput(e) {
    this.setData({
      searchText: e.detail.value
    })
  },

  // 跳转到搜索页面
  goToSearch() {
    const searchText = this.data.searchText.trim()
    if (!searchText) {
      wx.showToast({
        title: '请输入搜索关键词',
        icon: 'none'
      })
      return
    }
    
    wx.navigateTo({
      url: `/pages/search/search?keyword=${encodeURIComponent(searchText)}`
    })
  },
  onSearch() {
    // 搜索功能实现
    const keys = this.data.searchText
    if (!keys) return
    
    wx.request({
      url: 'http://localhost:5000/searchArticle',
      method: 'POST',
      data: { keys: keys },
      success: (res) => {
        if (res.data.data) {
          this.setData({
            articles: res.data.data,
            hasMore: false
          })
        }
      }
    })
  },

  // 监听滚动事件
  onScroll(e) {
    const scrollTop = e.detail.scrollTop
    // 当滚动距离超过500rpx时显示置顶按钮
    this.setData({
      showTopButton: scrollTop > 500
    })
  },

  // 点击置顶按钮
  scrollToTop() {
    this.setData({
      scrollTop: 0,
      showTopButton: false
    })
  }

})