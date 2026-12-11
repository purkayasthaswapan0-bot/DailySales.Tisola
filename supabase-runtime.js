/* Supabase browser runtime replacing Claude artifact integrations. */
(function(){
  if(!window.supabase||!window.TISOLA_SUPABASE_URL||window.TISOLA_SUPABASE_URL.indexOf("YOUR-PROJECT")>=0){
    window.tisolaBackendError="Add your Supabase URL and anon key to supabase-config.js.";return;
  }
  var client=window.supabase.createClient(window.TISOLA_SUPABASE_URL,window.TISOLA_SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  window.tisolaSupabase=client;
  var headers={"Sheet1":["Entry no.","Date","Customer name","Product","Quantity","Unit price (INR)","Total (INR)","Channel","Notes","ID","Created","Updated","Mobile","Cash received (INR)","UPI received (INR)","Balance (INR)","UQC","Address"],"Users":["Login ID","Name","Password hash","Role","Active","Created"],"Products":["Product","UQC","Active"],"Audit Log":["Date/time","User","Action","Entry","Changes","Previous","New","Sale ID"]};
  function colIndex(s){var n=0;for(var i=0;i<s.length;i++)n=n*26+s.charCodeAt(i)-64;return n-1}
  function parseRange(range){var p=range.split("!"),tab=(p[0]||"Sheet1").replace(/^'/,"").replace(/'$/,""),a=p[1]||"A1",m=a.match(/^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/);return{tab:tab,col:colIndex(m?m[1]:"A"),row:Number(m?m[2]:1),endRow:Number(m&&m[4]?m[4]:m?m[2]:1)}}
  function callTool(provider,method,args){
    var rg=parseRange(args.range||"A1");
    if(method==="get_values"){
      return client.from("sheet_rows").select("row_number,cells").eq("sheet_name",rg.tab).gte("row_number",rg.row).lte("row_number",rg.endRow).order("row_number").then(function(res){
        if(res.error)throw res.error;var out=[],data=res.data||[];
        data.forEach(function(x){out[x.row_number-rg.row]=x.cells||[]});
        if(rg.row===1&&!out[0])out[0]=headers[rg.tab]||[];
        return{payload:{values:out.map(function(x){return x||[]})}};
      });
    }
    if(method==="update_values"){
      var values=args.values||[],jobs=[];
      values.forEach(function(cells,i){var row=rg.row+i;
        if(rg.col===0){jobs.push(Promise.resolve({sheet_name:rg.tab,row_number:row,cells:cells,updated_at:new Date().toISOString()}));}
        else jobs.push(client.from("sheet_rows").select("cells").eq("sheet_name",rg.tab).eq("row_number",row).maybeSingle().then(function(r){
          if(r.error)throw r.error;var old=(r.data&&r.data.cells)||[],patched=old.slice();
          cells.forEach(function(v,j){patched[rg.col+j]=v});return{sheet_name:rg.tab,row_number:row,cells:patched,updated_at:new Date().toISOString()};
        }));
      });
      return Promise.all(jobs).then(function(rows){return client.from("sheet_rows").upsert(rows,{onConflict:"sheet_name,row_number"}).then(function(r){
        if(r.error)throw r.error;
        if(rg.tab==="Users")return Promise.all(rows.filter(function(x){return x.row_number>1&&x.cells[0]}).map(function(x){return client.from("user_profiles").update({role:String(x.cells[3]||"user").toLowerCase()==="admin"?"admin":"user",active:String(x.cells[4]||"").toLowerCase()==="yes"}).eq("login_id",String(x.cells[0]).toLowerCase())})).then(function(){return{payload:{updatedRows:rows.length}}});
        return{payload:{updatedRows:rows.length}};
      })});
    }
    return Promise.reject(new Error("Unsupported Sheets-style action: "+method));
  }
  window.tisolaSheets={callTool:callTool};
})();
