import gzip,json,struct,pathlib,math
models,_=json.loads(gzip.decompress((pathlib.Path(__file__).resolve().parent/'hub'/'model'/'firelens.json.gz').read_bytes()))
def predict(values):
    if len(values)!=6 or any(not -1<=v<=1 for v in values):
        raise ValueError('Provide six finite indices between -1 and 1')
    x=struct.unpack('6f',struct.pack('6f',*values))
    def tree(left,right,feature,cut,out):
        i=0
        while left[i]>=0:
            i=(left if x[feature[i]]<=cut[i] else right)[i]
        return out[i]
    return [math.fsum(tree(*t) for t in forest)/len(forest) for _,_,forest in models]
if __name__=='__main__':
    print(predict([.69858,.69838,.51508,.50146,.24106,.25143]))
