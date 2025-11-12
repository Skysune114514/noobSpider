// pages/search/search.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    searchText: '',
    articles: [],
    loading: false,
    isSearchResult: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 页面加载时的初始化
    if (options.keyword) {
      const keyword = decodeURIComponent(options.keyword)
      this.setData({
        searchText: keyword
      })
      // 自动执行搜索
      this.onSearch()
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

  // 搜索输入处理
  onSearchInput(e) {
    this.setData({
      searchText: e.detail.value
    })
  },

  // 执行搜索
  onSearch() {
    const keys = this.data.searchText.trim()
    if (!keys) {
      wx.showToast({
        title: '请输入搜索关键词',
        icon: 'none'
      })
      return
    }
    
    this.setData({ 
      loading: true,
      isSearchResult: true
    })
    
    wx.request({
      url: 'http://localhost:5000/searchArticle',
      method: 'POST',
      data: { keys: keys },
      success: (res) => {
        if (res.data.data && res.data.data.length > 0) {
          this.setData({
            articles: res.data.data
          })
          wx.showToast({
            title: `找到 ${res.data.data.length} 条结果`,
            icon: 'success'
          })
        } else {
          this.setData({
            articles: []
          })
          wx.showToast({
            title: '未找到相关结果',
            icon: 'none'
          })
        }
      },
      fail: () => {
        wx.showToast({
          title: '搜索失败，请重试',
          icon: 'none'
        })
      },
      complete: () => {
        this.setData({ loading: false })
      }
    })
  },

  // 跳转到文章详情
  goToArticle(e) {
    const url = e.currentTarget.dataset.url
    wx.navigateTo({
      url: `/pages/article/article?id=${encodeURIComponent(url)}`
    })
  }
})