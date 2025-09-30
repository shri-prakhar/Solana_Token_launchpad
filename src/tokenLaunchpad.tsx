    import {  createAssociatedTokenAccountInstruction, createInitializeMetadataPointerInstruction, createInitializeMintInstruction , createMintToInstruction, ExtensionType, getAssociatedTokenAddressSync, getMintLen, LENGTH_SIZE, TOKEN_2022_PROGRAM_ID, TYPE_SIZE } from "@solana/spl-token";
    import { createInitializeInstruction, pack  } from "@solana/spl-token-metadata";
    import { useConnection, useWallet } from "@solana/wallet-adapter-react";
    import { Keypair,  LAMPORTS_PER_SOL,  SystemProgram, Transaction } from "@solana/web3.js";
    import { useRef, useState } from "react";

    export default function TokenLauchpad() {
        const NameRef = useRef<HTMLInputElement | null>(null);
        const SymbolRef = useRef<HTMLInputElement | null>(null);
        const imgurlRef = useRef<HTMLInputElement | null>(null);
        const supplyRef = useRef<HTMLInputElement | null>(null);
        const wallet = useWallet();
        const { connection } = useConnection();
        const [isLoading , Setloading] = useState(false)

        async function handleSubmit(event: React.FormEvent) {
            event.preventDefault();

            const Name = NameRef.current?.value.trim() as string;
            const symbol = SymbolRef.current?.value.trim() as string;
            const uri = imgurlRef.current?.value.trim() as string;
            const amountString = supplyRef.current?.value.trim();
            const amount = Number(amountString)
            const keypair = Keypair.generate();
            const metadata ={
                mint: keypair.publicKey,
                name:Name,
                symbol,
                uri,
                additionalMetadata:[],
            }

            const mint_len = getMintLen([ExtensionType.MetadataPointer])//this is a pointer to the metadata (calculates the size in bytes)
            const metadata_len = TYPE_SIZE + LENGTH_SIZE + pack(metadata).length; //size for type enum (TYPE_SIZE)
            //size for storing the length of metadata (LENGTH_SIZE)
            //pack does serialize thw size of metadata structure 

            
            if (!wallet.publicKey){
                alert("Please connect your wallet")
                return
            }

            if (!amount || isNaN(amount) || amount <= 0){
                alert("Please enter valid amount ")
                return
            }


            const lamports  = await connection.getMinimumBalanceForRentExemption(mint_len + metadata_len);

            const transaction = new Transaction();



            Setloading(true)
            try {
            transaction.add(SystemProgram.createAccount({
                fromPubkey:wallet.publicKey,
                newAccountPubkey: keypair.publicKey,
                space:mint_len,
                lamports,
                programId:TOKEN_2022_PROGRAM_ID
            }),
            createInitializeMetadataPointerInstruction(keypair.publicKey  ,wallet.publicKey , wallet.publicKey ,  TOKEN_2022_PROGRAM_ID),
            createInitializeMintInstruction(keypair.publicKey , 9 ,wallet.publicKey , wallet.publicKey , TOKEN_2022_PROGRAM_ID),
            createInitializeInstruction({
                programId:TOKEN_2022_PROGRAM_ID,
                mint: keypair.publicKey,
                metadata:keypair.publicKey,
                name:metadata.name,
                symbol:metadata.symbol,
                uri: metadata.uri,
                mintAuthority: wallet.publicKey,
                updateAuthority:wallet.publicKey
            }),  
            
            )
            transaction.feePayer= wallet.publicKey;
            transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
            transaction.partialSign(keypair)
            
            await wallet.sendTransaction(transaction,connection)
            alert(`created token mint at ${keypair.publicKey.toBase58()}`);

            const associatedToken  = getAssociatedTokenAddressSync(
                keypair.publicKey,
                wallet.publicKey,
                false,
                TOKEN_2022_PROGRAM_ID
            )

            console.log(associatedToken.toBase58())
            const transaction2 = new Transaction().add(createAssociatedTokenAccountInstruction(
                wallet.publicKey,
                associatedToken,
                wallet.publicKey,
                keypair.publicKey,
                TOKEN_2022_PROGRAM_ID
            ));
            await wallet.sendTransaction(transaction2,connection)

            const transaction3 = new Transaction().add(
                createMintToInstruction(keypair.publicKey , associatedToken , wallet.publicKey, amount * LAMPORTS_PER_SOL , [] , TOKEN_2022_PROGRAM_ID)
            )

            await wallet.sendTransaction(transaction3 , connection)

            alert("Minted")

            } catch (error) {
                console.error("Transaction failed:", error);
                alert("Transaction failed. Please try again.");
            } finally {
                Setloading(false);
            }
            }

        return (
            
                <form onSubmit={handleSubmit} className="p-8 rounded-lg bg-gray-800 shadow-md w-140 ">
                    <h2 className="text-3xl font-semibold text-white text-center mb-5">Solana Token Launchpad </h2>
                    <label className="text-white font-semibold text-lg"> Name </label>
                    <input
                        type="text"
                        placeholder="Name of your token"
                        ref={NameRef}
                        className="w-full p-3 mb-4 border border-gray-300 rounded-md text-white font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <label className="text-white font-semibold text-lg"> Symbol </label>
                    <input
                        type="text"
                        placeholder="Symbol for your coin"
                        ref={SymbolRef}
                        className="w-full p-3 mb-4 border border-gray-300 rounded-md text-white font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <label className="text-white font-semibold text-lg"> Image Url </label>
                    <input
                        type="text"
                        placeholder="img url...."
                        ref={imgurlRef}
                        className="w-full p-3 mb-4 border border-gray-300 rounded-md text-white font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <label className="text-white font-semibold text-lg"> Initial supply </label>
                    <input
                        type="text"
                        placeholder="supply"
                        ref={supplyRef}
                        className="w-full p-3 mb-4 border border-gray-300 rounded-md text-white font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-3 text-white font-semibold rounded-md transition-all duration-300 ${isLoading ? 'bg-gray-500 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-800 cursor-pointer'}`}
                    >
                        {isLoading ? (
                            <div className="w-8 h-8 border-4 border-t-4 border-white border-solid rounded-full animate-spin mx-auto"></div>
                        ) : (
                            "Create Token"
                        )}
                    </button>
            </form>
        );
    }